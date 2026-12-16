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

export class FacebookPlatformService implements SocialPlatformService {
  public readonly platform = PlatformType.FACEBOOK;

  private get graphBase(): string {
    return `https://graph.facebook.com/${env.META_GRAPH_API_VERSION}`;
  }

  public isConfigured(): boolean {
    return Boolean(env.META_APP_ID && env.META_APP_SECRET && env.META_FACEBOOK_REDIRECT_URI);
  }

  private assertConfigured(): void {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableError(
        'Facebook Pages integration is not configured. Set META_APP_ID, META_APP_SECRET, and META_FACEBOOK_REDIRECT_URI.',
        undefined,
        'FACEBOOK_NOT_CONFIGURED'
      );
    }
  }

  public buildAuthorizationUrl(state: string): string {
    this.assertConfigured();
    const scopes = PLATFORM_SPECS[PlatformType.FACEBOOK].requiredScopes.join(',');
    const url = new URL(`https://www.facebook.com/${env.META_GRAPH_API_VERSION}/dialog/oauth`);
    url.searchParams.set('client_id', env.META_APP_ID);
    url.searchParams.set('redirect_uri', env.META_FACEBOOK_REDIRECT_URI);
    url.searchParams.set('state', state);
    url.searchParams.set('scope', scopes);
    url.searchParams.set('response_type', 'code');
    return url.toString();
  }

  private classifyMetaError(status: number, body: Record<string, any>): PlatformApiError {
    const err = body?.error || {};
    const code = Number(err.code);
    const subcode = Number(err.error_subcode);
    const message = err.message || `Meta Graph API returned HTTP ${status}`;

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
    if (code === 4 || code === 17 || code === 32 || code === 613 || code === 80002 || status === 429) {
      return new PlatformApiError({
        platform: this.platform,
        category: 'RATE_LIMITED',
        message,
        httpStatus: status,
        platformErrorCode: String(code || status),
        retryAfterSeconds: 300,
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

    // 1. Exchange authorization code for short-lived User Access Token
    const tokenUrl = new URL(`${this.graphBase}/oauth/access_token`);
    tokenUrl.searchParams.set('client_id', env.META_APP_ID);
    tokenUrl.searchParams.set('client_secret', env.META_APP_SECRET);
    tokenUrl.searchParams.set('redirect_uri', env.META_FACEBOOK_REDIRECT_URI);
    tokenUrl.searchParams.set('code', code);

    const shortLived = await this.graphRequest<{ access_token: string }>(tokenUrl.toString());

    // 2. Exchange short-lived User Access Token for long-lived User Access Token (~60 days)
    const longLivedUrl = new URL(`${this.graphBase}/oauth/access_token`);
    longLivedUrl.searchParams.set('grant_type', 'fb_exchange_token');
    longLivedUrl.searchParams.set('client_id', env.META_APP_ID);
    longLivedUrl.searchParams.set('client_secret', env.META_APP_SECRET);
    longLivedUrl.searchParams.set('fb_exchange_token', shortLived.access_token);

    const longLived = await this.graphRequest<{ access_token: string }>(longLivedUrl.toString());

    // 3. Fetch Pages managed by user with Page Access Tokens (derived from long-lived token)
    const pagesUrl = new URL(`${this.graphBase}/me/accounts`);
    pagesUrl.searchParams.set(
      'fields',
      'id,name,username,link,picture{url},access_token,tasks,category'
    );
    pagesUrl.searchParams.set('access_token', longLived.access_token);

    const pagesResp = await this.graphRequest<{ data: Array<Record<string, any>> }>(
      pagesUrl.toString()
    );

    const eligiblePages = (pagesResp.data || []).filter((page) => {
      const tasks: string[] = Array.isArray(page.tasks) ? page.tasks : [];
      return (
        Boolean(page.access_token) &&
        (tasks.length === 0 || tasks.includes('CREATE_CONTENT') || tasks.includes('MANAGE'))
      );
    });

    return eligiblePages.map((page) => ({
      externalAccountId: String(page.id),
      accountType: SocialAccountType.FACEBOOK_PAGE,
      accountName: String(page.name),
      username: page.username ? String(page.username) : null,
      profileUrl: page.link ? String(page.link) : `https://www.facebook.com/${page.id}`,
      avatarUrl: page.picture?.data?.url ?? null,
      accessToken: String(page.access_token),
      refreshToken: null,
      tokenExpiresAt: null, // Page tokens derived from long-lived user tokens do not have fixed timer expiry
      scopes: PLATFORM_SPECS[PlatformType.FACEBOOK].requiredScopes,
      metadata: {
        category: page.category ?? null,
        tasks: page.tasks ?? [],
      },
    }));
  }

  public async publish(payload: PublishPayload): Promise<PublishResult> {
    const { externalAccountId, accessToken, caption, linkUrl, media } = payload;

    const videos = media.filter((m) => m.mediaType === MediaType.VIDEO);
    const images = media.filter((m) => m.mediaType === MediaType.IMAGE);

    // 1. Video Post
    if (videos.length > 0) {
      const body = new URLSearchParams({
        file_url: videos[0].url,
        description: caption,
        access_token: accessToken,
      });
      const resp = await this.graphRequest<{ id: string }>(
        `${this.graphBase}/${encodeURIComponent(externalAccountId)}/videos`,
        { method: 'POST', body }
      );
      return {
        externalPostId: resp.id,
        externalPostUrl: `https://www.facebook.com/${externalAccountId}/videos/${resp.id}`,
        rawResponse: resp,
      };
    }

    // 2. Single Image Post
    if (images.length === 1) {
      const body = new URLSearchParams({
        url: images[0].url,
        caption,
        published: 'true',
        access_token: accessToken,
      });
      const resp = await this.graphRequest<{ id: string; post_id?: string }>(
        `${this.graphBase}/${encodeURIComponent(externalAccountId)}/photos`,
        { method: 'POST', body }
      );
      const postId = resp.post_id || resp.id;
      return {
        externalPostId: postId,
        externalPostUrl: `https://www.facebook.com/${postId}`,
        rawResponse: resp,
      };
    }

    // 3. Multi-Image Post (upload unpublished photos, then attach to feed post)
    if (images.length > 1) {
      const uploadedIds: string[] = [];
      for (const img of images) {
        const photoBody = new URLSearchParams({
          url: img.url,
          published: 'false',
          access_token: accessToken,
        });
        const photoResp = await this.graphRequest<{ id: string }>(
          `${this.graphBase}/${encodeURIComponent(externalAccountId)}/photos`,
          { method: 'POST', body: photoBody }
        );
        uploadedIds.push(photoResp.id);
      }

      const feedBody = new URLSearchParams({
        message: caption,
        access_token: accessToken,
      });
      uploadedIds.forEach((id, idx) => {
        feedBody.set(`attached_media[${idx}]`, JSON.stringify({ media_fbid: id }));
      });

      const feedResp = await this.graphRequest<{ id: string }>(
        `${this.graphBase}/${encodeURIComponent(externalAccountId)}/feed`,
        { method: 'POST', body: feedBody }
      );
      return {
        externalPostId: feedResp.id,
        externalPostUrl: `https://www.facebook.com/${feedResp.id}`,
        rawResponse: feedResp,
      };
    }

    // 4. Text / Link Post
    const feedBody = new URLSearchParams({
      message: caption,
      access_token: accessToken,
    });
    if (linkUrl) {
      feedBody.set('link', linkUrl);
    }

    const resp = await this.graphRequest<{ id: string }>(
      `${this.graphBase}/${encodeURIComponent(externalAccountId)}/feed`,
      { method: 'POST', body: feedBody }
    );
    return {
      externalPostId: resp.id,
      externalPostUrl: `https://www.facebook.com/${resp.id}`,
      rawResponse: resp,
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

    const sinceTs = Math.floor(params.since.getTime() / 1000);
    const untilTs = Math.floor(params.until.getTime() / 1000);

    // Fetch followers count
    let followersCount: number | null = null;
    try {
      const pageInfoUrl = new URL(
        `${this.graphBase}/${encodeURIComponent(params.externalAccountId)}`
      );
      pageInfoUrl.searchParams.set('fields', 'followers_count,fan_count');
      pageInfoUrl.searchParams.set('access_token', params.accessToken);
      const pageInfo = await this.graphRequest<Record<string, any>>(pageInfoUrl.toString());
      raw.pageInfo = pageInfo;
      followersCount =
        typeof pageInfo.followers_count === 'number'
          ? pageInfo.followers_count
          : typeof pageInfo.fan_count === 'number'
            ? pageInfo.fan_count
            : null;
    } catch {
      unavailableMetrics.push('followersCount');
    }

    // Fetch Page Insights (requires read_insights / pages_read_engagement)
    let impressions: number | null = null;
    let reach: number | null = null;
    let engagement: number | null = null;

    try {
      const insightsUrl = new URL(
        `${this.graphBase}/${encodeURIComponent(params.externalAccountId)}/insights`
      );
      insightsUrl.searchParams.set(
        'metric',
        'page_impressions,page_impressions_unique,page_post_engagements'
      );
      insightsUrl.searchParams.set('period', 'day');
      insightsUrl.searchParams.set('since', String(sinceTs));
      insightsUrl.searchParams.set('until', String(untilTs));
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

      impressions = sumMetric('page_impressions');
      reach = sumMetric('page_impressions_unique');
      engagement = sumMetric('page_post_engagements');
    } catch (err) {
      raw.insightsError = err instanceof Error ? err.message : String(err);
    }

    if (impressions === null) unavailableMetrics.push('impressions');
    if (reach === null) unavailableMetrics.push('reach');
    if (engagement === null) unavailableMetrics.push('engagement');
    // Page-level endpoint does not split likes/comments/shares/saves reliably without post-level crawl
    unavailableMetrics.push('likes', 'comments', 'shares', 'saves', 'clicks');

    const engagementRate =
      engagement !== null && impressions !== null && impressions > 0
        ? Number(((engagement / impressions) * 100).toFixed(2))
        : null;

    return {
      metricDate: params.until,
      postsPublished: null,
      reach,
      impressions,
      likes: null,
      comments: null,
      shares: null,
      saves: null,
      clicks: null,
      engagement,
      engagementRate,
      followersCount,
      unavailableMetrics: Array.from(new Set(unavailableMetrics)),
      rawMetrics: raw,
    };
  }
}
