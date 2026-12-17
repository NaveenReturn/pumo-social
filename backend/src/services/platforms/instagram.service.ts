import { MediaType, PlatformType, SocialAccountType } from '@prisma/client';
import { env } from '../../config/env';
import { PLATFORM_SPECS } from '../../config/platforms';
import { ServiceUnavailableError } from '../../utils/errors';
import {
  DiscoveredSocialAccount,
  PlatformAnalyticsSnapshot,
  PlatformApiError,
  PublishPayload,
  PublishResult,
  SocialPlatformService,
} from './platform.interface';

const CONTAINER_POLL_INTERVAL_MS = 3000;
const CONTAINER_POLL_MAX_ATTEMPTS = 20;

export class InstagramPlatformService implements SocialPlatformService {
  public readonly platform = PlatformType.INSTAGRAM;

  private get graphBase(): string {
    return `https://graph.facebook.com/${env.META_GRAPH_API_VERSION}`;
  }

  public isConfigured(): boolean {
    return Boolean(env.META_APP_ID && env.META_APP_SECRET && env.META_INSTAGRAM_REDIRECT_URI);
  }

  private assertConfigured(): void {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableError(
        'Instagram Professional integration is not configured. Set META_APP_ID, META_APP_SECRET, and META_INSTAGRAM_REDIRECT_URI.',
        undefined,
        'INSTAGRAM_NOT_CONFIGURED'
      );
    }
  }

  public buildAuthorizationUrl(state: string): string {
    this.assertConfigured();
    const scopes = PLATFORM_SPECS[PlatformType.INSTAGRAM].requiredScopes.join(',');
    const url = new URL(`https://www.facebook.com/${env.META_GRAPH_API_VERSION}/dialog/oauth`);
    url.searchParams.set('client_id', env.META_APP_ID);
    url.searchParams.set('redirect_uri', env.META_INSTAGRAM_REDIRECT_URI);
    url.searchParams.set('state', state);
    url.searchParams.set('scope', scopes);
    url.searchParams.set('response_type', 'code');
    return url.toString();
  }

  private classifyMetaError(status: number, body: Record<string, any>): PlatformApiError {
    const err = body?.error || {};
    const code = Number(err.code);
    const subcode = Number(err.error_subcode);
    const message = err.message || `Instagram Graph API returned HTTP ${status}`;

    if (code === 190 || subcode === 463 || subcode === 467) {
      return new PlatformApiError({
        platform: this.platform,
        category: 'TOKEN_EXPIRED',
        message,
        httpStatus: status,
        platformErrorCode: String(code),
        rawResponse: body,
      });
    }
    if (
      code === 4 ||
      code === 9 ||
      code === 17 ||
      code === 32 ||
      code === 613 ||
      code === 80002 ||
      subcode === 2207042 ||
      status === 429
    ) {
      return new PlatformApiError({
        platform: this.platform,
        category: 'RATE_LIMITED',
        message,
        httpStatus: status,
        platformErrorCode: subcode ? `${code}:${subcode}` : String(code || status),
        retryAfterSeconds: 600,
        rawResponse: body,
      });
    }
    if (code === 10 || code === 200 || status === 403) {
      return new PlatformApiError({
        platform: this.platform,
        category: 'PERMISSION_ERROR',
        message,
        httpStatus: status,
        platformErrorCode: String(code || status),
        rawResponse: body,
      });
    }
    if (status >= 500 || err.is_transient === true) {
      return new PlatformApiError({
        platform: this.platform,
        category: 'TRANSIENT_ERROR',
        message,
        httpStatus: status,
        platformErrorCode: code ? String(code) : undefined,
        rawResponse: body,
      });
    }
    return new PlatformApiError({
      platform: this.platform,
      category: 'PERMANENT_ERROR',
      message,
      httpStatus: status,
      platformErrorCode: code ? String(code) : undefined,
      rawResponse: body,
    });
  }

  private async graphRequest<T = any>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, init);
    const text = await res.text();
    let json: Record<string, any> = {};
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      json = { rawText: text };
    }
    if (!res.ok || json.error) {
      throw this.classifyMetaError(res.status, json);
    }
    return json as T;
  }

  public async handleOAuthCallback(code: string): Promise<DiscoveredSocialAccount[]> {
    this.assertConfigured();

    // 1. Exchange code for short-lived token
    const tokenUrl = new URL(`${this.graphBase}/oauth/access_token`);
    tokenUrl.searchParams.set('client_id', env.META_APP_ID);
    tokenUrl.searchParams.set('client_secret', env.META_APP_SECRET);
    tokenUrl.searchParams.set('redirect_uri', env.META_INSTAGRAM_REDIRECT_URI);
    tokenUrl.searchParams.set('code', code);

    const shortLived = await this.graphRequest<{ access_token: string }>(tokenUrl.toString());

    // 2. Exchange for long-lived User Access Token (~60 days)
    const longLivedUrl = new URL(`${this.graphBase}/oauth/access_token`);
    longLivedUrl.searchParams.set('grant_type', 'fb_exchange_token');
    longLivedUrl.searchParams.set('client_id', env.META_APP_ID);
    longLivedUrl.searchParams.set('client_secret', env.META_APP_SECRET);
    longLivedUrl.searchParams.set('fb_exchange_token', shortLived.access_token);

    const longLived = await this.graphRequest<{ access_token: string; expires_in?: number }>(
      longLivedUrl.toString()
    );
    const tokenExpiresAt = longLived.expires_in
      ? new Date(Date.now() + longLived.expires_in * 1000)
      : new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);

    // 3. Discover Instagram Professional accounts linked to user's Facebook Pages
    const pagesUrl = new URL(`${this.graphBase}/me/accounts`);
    pagesUrl.searchParams.set(
      'fields',
      'id,name,access_token,instagram_business_account{id,username,name,profile_picture_url,followers_count}'
    );
    pagesUrl.searchParams.set('access_token', longLived.access_token);

    const pagesResp = await this.graphRequest<{ data: Array<Record<string, any>> }>(
      pagesUrl.toString()
    );

    const discovered: DiscoveredSocialAccount[] = [];
    for (const page of pagesResp.data || []) {
      const ig = page.instagram_business_account;
      if (!ig || !ig.id) continue;

      discovered.push({
        externalAccountId: String(ig.id),
        accountType: SocialAccountType.INSTAGRAM_BUSINESS,
        accountName: String(ig.name || ig.username || `Instagram ${ig.id}`),
        username: ig.username ? String(ig.username) : null,
        profileUrl: ig.username ? `https://www.instagram.com/${ig.username}/` : null,
        avatarUrl: ig.profile_picture_url ?? null,
        accessToken: String(longLived.access_token),
        refreshToken: null,
        tokenExpiresAt,
        scopes: PLATFORM_SPECS[PlatformType.INSTAGRAM].requiredScopes,
        metadata: {
          linkedFacebookPageId: page.id,
          linkedFacebookPageName: page.name,
          followersCount: ig.followers_count ?? null,
        },
      });
    }

    return discovered;
  }

  private async waitForContainerReady(containerId: string, accessToken: string): Promise<void> {
    for (let attempt = 0; attempt < CONTAINER_POLL_MAX_ATTEMPTS; attempt++) {
      const url = new URL(`${this.graphBase}/${encodeURIComponent(containerId)}`);
      url.searchParams.set('fields', 'status_code,status');
      url.searchParams.set('access_token', accessToken);

      const statusResp = await this.graphRequest<{ status_code?: string; status?: string }>(
        url.toString()
      );
      const code = statusResp.status_code;
      if (code === 'FINISHED' || code === 'PUBLISHED') {
        return;
      }
      if (code === 'ERROR' || code === 'EXPIRED') {
        throw new PlatformApiError({
          platform: this.platform,
          category: 'PERMANENT_ERROR',
          message: `Instagram media container ${containerId} failed with status ${code}: ${statusResp.status || 'Unknown error'}`,
          rawResponse: statusResp,
        });
      }
      await new Promise((r) => setTimeout(r, CONTAINER_POLL_INTERVAL_MS));
    }

    throw new PlatformApiError({
      platform: this.platform,
      category: 'TRANSIENT_ERROR',
      message: `Timed out waiting for Instagram media container ${containerId} to finish processing.`,
    });
  }

  public async publish(payload: PublishPayload): Promise<PublishResult> {
    const { externalAccountId, accessToken, caption, media } = payload;

    if (media.length === 0) {
      throw new PlatformApiError({
        platform: this.platform,
        category: 'VALIDATION_ERROR',
        message: 'Instagram Content Publishing API requires at least one image or video asset.',
      });
    }

    // Check rolling 24h content publishing quota before container creation
    const limitUrl = new URL(
      `${this.graphBase}/${encodeURIComponent(externalAccountId)}/content_publishing_limit`
    );
    limitUrl.searchParams.set('fields', 'config,quota_usage');
    limitUrl.searchParams.set('access_token', accessToken);
    const quotaResp = await this.graphRequest<{
      data?: Array<{ quota_usage?: number; config?: { quota_total?: number } }>;
    }>(limitUrl.toString());

    const quotaInfo = quotaResp.data?.[0];
    if (
      quotaInfo?.quota_usage !== undefined &&
      quotaInfo?.config?.quota_total !== undefined &&
      quotaInfo.quota_usage >= quotaInfo.config.quota_total
    ) {
      throw new PlatformApiError({
        platform: this.platform,
        category: 'RATE_LIMITED',
        message: `Instagram rolling 24h publishing quota reached (${quotaInfo.quota_usage}/${quotaInfo.config.quota_total}).`,
        retryAfterSeconds: 3600,
        rawResponse: quotaResp,
      });
    }

    let creationId: string;

    if (media.length === 1) {
      // Single image or Reel video container
      const item = media[0];
      const body = new URLSearchParams({
        caption,
        access_token: accessToken,
      });
      if (item.mediaType === MediaType.VIDEO) {
        body.set('media_type', 'REELS');
        body.set('video_url', item.url);
      } else {
        body.set('image_url', item.url);
      }

      const container = await this.graphRequest<{ id: string }>(
        `${this.graphBase}/${encodeURIComponent(externalAccountId)}/media`,
        { method: 'POST', body }
      );
      creationId = container.id;
      await this.waitForContainerReady(creationId, accessToken);
    } else {
      // Carousel container: create child containers, then parent carousel container
      const childIds: string[] = [];
      for (const item of media) {
        const childBody = new URLSearchParams({
          is_carousel_item: 'true',
          access_token: accessToken,
        });
        if (item.mediaType === MediaType.VIDEO) {
          childBody.set('media_type', 'VIDEO');
          childBody.set('video_url', item.url);
        } else {
          childBody.set('image_url', item.url);
        }
        const childResp = await this.graphRequest<{ id: string }>(
          `${this.graphBase}/${encodeURIComponent(externalAccountId)}/media`,
          { method: 'POST', body: childBody }
        );
        await this.waitForContainerReady(childResp.id, accessToken);
        childIds.push(childResp.id);
      }

      const parentBody = new URLSearchParams({
        media_type: 'CAROUSEL',
        children: childIds.join(','),
        caption,
        access_token: accessToken,
      });
      const parentResp = await this.graphRequest<{ id: string }>(
        `${this.graphBase}/${encodeURIComponent(externalAccountId)}/media`,
        { method: 'POST', body: parentBody }
      );
      creationId = parentResp.id;
      await this.waitForContainerReady(creationId, accessToken);
    }

    // Step 3: Publish container
    const publishBody = new URLSearchParams({
      creation_id: creationId,
      access_token: accessToken,
    });
    const publishResp = await this.graphRequest<{ id: string }>(
      `${this.graphBase}/${encodeURIComponent(externalAccountId)}/media_publish`,
      { method: 'POST', body: publishBody }
    );

    // Fetch permalink if available
    let permalink: string | null = null;
    try {
      const linkUrl = new URL(`${this.graphBase}/${encodeURIComponent(publishResp.id)}`);
      linkUrl.searchParams.set('fields', 'permalink');
      linkUrl.searchParams.set('access_token', accessToken);
      const linkResp = await this.graphRequest<{ permalink?: string }>(linkUrl.toString());
      permalink = linkResp.permalink ?? null;
    } catch {
      // Non-fatal
    }

    return {
      externalPostId: publishResp.id,
      externalPostUrl: permalink,
      rawResponse: publishResp,
    };
  }

  public async fetchAccountAnalytics(params: {
    externalAccountId: string;
    accessToken: string;
    since: Date;
    until: Date;
  }): Promise<PlatformAnalyticsSnapshot> {
    const unavailableMetrics: string[] = [];
    const raw: Record<string, unknown> = {};

    let followersCount: number | null = null;
    let postsPublished: number | null = null;
    try {
      const profileUrl = new URL(
        `${this.graphBase}/${encodeURIComponent(params.externalAccountId)}`
      );
      profileUrl.searchParams.set('fields', 'followers_count,media_count');
      profileUrl.searchParams.set('access_token', params.accessToken);
      const profileResp = await this.graphRequest<Record<string, any>>(profileUrl.toString());
      raw.profile = profileResp;
      if (typeof profileResp.followers_count === 'number') {
        followersCount = profileResp.followers_count;
      }
      if (typeof profileResp.media_count === 'number') {
        postsPublished = profileResp.media_count;
      }
    } catch {
      unavailableMetrics.push('followersCount');
    }

    let reach: number | null = null;
    let impressions: number | null = null;

    try {
      const insightsUrl = new URL(
        `${this.graphBase}/${encodeURIComponent(params.externalAccountId)}/insights`
      );
      insightsUrl.searchParams.set('metric', 'reach,views');
      insightsUrl.searchParams.set('period', 'day');
      insightsUrl.searchParams.set('since', String(Math.floor(params.since.getTime() / 1000)));
      insightsUrl.searchParams.set('until', String(Math.floor(params.until.getTime() / 1000)));
      insightsUrl.searchParams.set('access_token', params.accessToken);

      const insightsResp = await this.graphRequest<{ data?: Array<Record<string, any>> }>(
        insightsUrl.toString()
      );
      raw.insights = insightsResp;

      const sumMetric = (name: string): number | null => {
        const entry = insightsResp.data?.find((d) => d.name === name);
        if (!entry || !Array.isArray(entry.values) || entry.values.length === 0) return null;
        return entry.values.reduce((acc: number, v: any) => acc + (Number(v.value) || 0), 0);
      };

      reach = sumMetric('reach');
      impressions = sumMetric('views');
    } catch (err) {
      raw.insightsError = err instanceof Error ? err.message : String(err);
    }

    if (reach === null) unavailableMetrics.push('reach');
    if (impressions === null) unavailableMetrics.push('impressions');
    unavailableMetrics.push('likes', 'comments', 'shares', 'saves', 'clicks', 'engagement');

    return {
      metricDate: params.until,
      postsPublished,
      reach,
      impressions,
      likes: null,
      comments: null,
      shares: null,
      saves: null,
      clicks: null,
      engagement: null,
      engagementRate: null,
      followersCount,
      unavailableMetrics: Array.from(new Set(unavailableMetrics)),
      rawMetrics: raw,
    };
  }
}
