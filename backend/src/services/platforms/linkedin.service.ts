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
  TokenRefreshResult,
} from './platform.interface';

export class LinkedInPlatformService implements SocialPlatformService {
  public readonly platform = PlatformType.LINKEDIN;

  private get apiHeadersBase(): Record<string, string> {
    return {
      'Linkedin-Version': env.LINKEDIN_API_VERSION,
      'X-Restli-Protocol-Version': '2.0.0',
    };
  }

  public isConfigured(): boolean {
    return Boolean(env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET && env.LINKEDIN_REDIRECT_URI);
  }

  private assertConfigured(): void {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableError(
        'LinkedIn Pages integration is not configured. Set LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, and LINKEDIN_REDIRECT_URI.',
        undefined,
        'LINKEDIN_NOT_CONFIGURED'
      );
    }
  }

  public buildAuthorizationUrl(state: string): string {
    this.assertConfigured();
    const scopes = PLATFORM_SPECS[PlatformType.LINKEDIN].requiredScopes.join(' ');
    const url = new URL('https://www.linkedin.com/oauth/v2/authorization');
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('client_id', env.LINKEDIN_CLIENT_ID);
    url.searchParams.set('redirect_uri', env.LINKEDIN_REDIRECT_URI);
    url.searchParams.set('state', state);
    url.searchParams.set('scope', scopes);
    return url.toString();
  }

  private classifyLinkedInError(status: number, body: Record<string, any>): PlatformApiError {
    const message =
      body?.message || body?.error_description || body?.error || `LinkedIn API returned HTTP ${status}`;
    const code = String(body?.serviceErrorCode || body?.code || status);

    if (status === 401) {
      return new PlatformApiError({
        platform: this.platform,
        category: 'TOKEN_EXPIRED',
        message,
        httpStatus: status,
        platformErrorCode: code,
        rawResponse: body,
      });
    }
    if (status === 403) {
      return new PlatformApiError({
        platform: this.platform,
        category: 'PERMISSION_ERROR',
        message,
        httpStatus: status,
        platformErrorCode: code,
        rawResponse: body,
      });
    }
    if (status === 429) {
      return new PlatformApiError({
        platform: this.platform,
        category: 'RATE_LIMITED',
        message,
        httpStatus: status,
        platformErrorCode: code,
        retryAfterSeconds: 300,
        rawResponse: body,
      });
    }
    if (status >= 500) {
      return new PlatformApiError({
        platform: this.platform,
        category: 'TRANSIENT_ERROR',
        message,
        httpStatus: status,
        platformErrorCode: code,
        rawResponse: body,
      });
    }
    return new PlatformApiError({
      platform: this.platform,
      category: 'PERMANENT_ERROR',
      message,
      httpStatus: status,
      platformErrorCode: code,
      rawResponse: body,
    });
  }

  private async restRequest<T = any>(
    url: string,
    accessToken: string,
    init?: RequestInit
  ): Promise<{ data: T; headers: Headers }> {
    const res = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...this.apiHeadersBase,
        ...(init?.headers || {}),
      },
    });
    const text = await res.text();
    let json: Record<string, any> = {};
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      json = { rawText: text };
    }
    if (!res.ok) {
      throw this.classifyLinkedInError(res.status, json);
    }
    return { data: json as T, headers: res.headers };
  }

  public async handleOAuthCallback(code: string): Promise<DiscoveredSocialAccount[]> {
    this.assertConfigured();

    // 1. Exchange code for access + refresh token
    const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: env.LINKEDIN_REDIRECT_URI,
        client_id: env.LINKEDIN_CLIENT_ID,
        client_secret: env.LINKEDIN_CLIENT_SECRET,
      }),
    });
    const tokenJson = (await tokenRes.json()) as Record<string, any>;
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw this.classifyLinkedInError(tokenRes.status, tokenJson);
    }

    const accessToken = String(tokenJson.access_token);
    const refreshToken = tokenJson.refresh_token ? String(tokenJson.refresh_token) : null;
    const tokenExpiresAt = tokenJson.expires_in
      ? new Date(Date.now() + Number(tokenJson.expires_in) * 1000)
      : new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);

    // 2. Fetch organizations where user holds ADMINISTRATOR or CONTENT_ADMIN role
    const { data: acls } = await this.restRequest<{ elements?: Array<Record<string, any>> }>(
      'https://api.linkedin.com/rest/organizationAcls?q=roleAssignee&state=APPROVED',
      accessToken
    );

    const eligibleRoles = new Set(['ADMINISTRATOR', 'CONTENT_ADMIN', 'DIRECT_SPONSORED_CONTENT_POSTER']);
    const orgUrns = Array.from(
      new Set(
        (acls.elements || [])
          .filter((el) => eligibleRoles.has(String(el.role)))
          .map((el) => String(el.organization))
          .filter((urn) => urn.startsWith('urn:li:organization:'))
      )
    );

    const discovered: DiscoveredSocialAccount[] = [];
    for (const orgUrn of orgUrns) {
      const orgId = orgUrn.replace('urn:li:organization:', '');
      let name = `LinkedIn Organization ${orgId}`;
      let vanityName: string | null = null;

      try {
        const { data: orgDetails } = await this.restRequest<Record<string, any>>(
          `https://api.linkedin.com/rest/organizations/${encodeURIComponent(orgId)}`,
          accessToken
        );
        name = orgDetails.localizedName || name;
        vanityName = orgDetails.vanityName || null;
      } catch {
        // Fallback to orgId if details endpoint is restricted
      }

      discovered.push({
        externalAccountId: orgId,
        accountType: SocialAccountType.LINKEDIN_ORGANIZATION,
        accountName: name,
        username: vanityName,
        profileUrl: vanityName
          ? `https://www.linkedin.com/company/${vanityName}`
          : `https://www.linkedin.com/company/${orgId}`,
        avatarUrl: null,
        accessToken,
        refreshToken,
        tokenExpiresAt,
        scopes: PLATFORM_SPECS[PlatformType.LINKEDIN].requiredScopes,
        metadata: { organizationUrn: orgUrn },
      });
    }

    return discovered;
  }

  public async refreshToken(params: {
    accessToken: string;
    refreshToken?: string | null;
  }): Promise<TokenRefreshResult> {
    this.assertConfigured();
    if (!params.refreshToken) {
      throw new PlatformApiError({
        platform: this.platform,
        category: 'TOKEN_EXPIRED',
        message: 'LinkedIn refresh token is not available; account must be reconnected via OAuth.',
      });
    }

    const res = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: params.refreshToken,
        client_id: env.LINKEDIN_CLIENT_ID,
        client_secret: env.LINKEDIN_CLIENT_SECRET,
      }),
    });
    const json = (await res.json()) as Record<string, any>;
    if (!res.ok || !json.access_token) {
      throw this.classifyLinkedInError(res.status, json);
    }

    return {
      accessToken: String(json.access_token),
      refreshToken: json.refresh_token ? String(json.refresh_token) : params.refreshToken,
      tokenExpiresAt: json.expires_in
        ? new Date(Date.now() + Number(json.expires_in) * 1000)
        : null,
    };
  }

  private async downloadMediaBytes(url: string): Promise<Buffer> {
    const res = await fetch(url);
    if (!res.ok) {
      throw new PlatformApiError({
        platform: this.platform,
        category: 'TRANSIENT_ERROR',
        message: `Failed to fetch media asset from storage URL (${res.status}) before LinkedIn upload.`,
      });
    }
    const arrayBuffer = await res.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  private async uploadImage(
    ownerUrn: string,
    accessToken: string,
    mediaUrl: string,
    mimeType: string
  ): Promise<string> {
    const { data: initResp } = await this.restRequest<{
      value: { uploadUrl: string; image: string };
    }>('https://api.linkedin.com/rest/images?action=initializeUpload', accessToken, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initializeUploadRequest: { owner: ownerUrn } }),
    });

    const bytes = await this.downloadMediaBytes(mediaUrl);
    const putRes = await fetch(initResp.value.uploadUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': mimeType,
      },
      body: new Uint8Array(bytes),
    });
    if (!putRes.ok) {
      throw new PlatformApiError({
        platform: this.platform,
        category: putRes.status >= 500 ? 'TRANSIENT_ERROR' : 'PERMANENT_ERROR',
        message: `LinkedIn image binary upload failed with HTTP ${putRes.status}`,
        httpStatus: putRes.status,
      });
    }
    return initResp.value.image;
  }

  private async uploadVideo(
    ownerUrn: string,
    accessToken: string,
    mediaUrl: string,
    fileSizeBytes: number
  ): Promise<string> {
    const bytes = await this.downloadMediaBytes(mediaUrl);
    const actualSize = bytes.length || fileSizeBytes;

    const { data: initResp } = await this.restRequest<{
      value: {
        video: string;
        uploadToken: string;
        uploadInstructions: Array<{ uploadUrl: string; firstByte: number; lastByte: number }>;
      };
    }>('https://api.linkedin.com/rest/videos?action=initializeUpload', accessToken, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        initializeUploadRequest: {
          owner: ownerUrn,
          fileSizeBytes: actualSize,
          uploadCaptions: false,
          uploadThumbnail: false,
        },
      }),
    });

    const uploadedPartIds: string[] = [];
    for (const part of initResp.value.uploadInstructions) {
      const slice = bytes.subarray(part.firstByte, part.lastByte + 1);
      const putRes = await fetch(part.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: new Uint8Array(slice),
      });
      if (!putRes.ok) {
        throw new PlatformApiError({
          platform: this.platform,
          category: putRes.status >= 500 ? 'TRANSIENT_ERROR' : 'PERMANENT_ERROR',
          message: `LinkedIn video chunk upload failed with HTTP ${putRes.status}`,
          httpStatus: putRes.status,
        });
      }
      const etag = putRes.headers.get('etag');
      if (etag) uploadedPartIds.push(etag.replace(/"/g, ''));
    }

    await this.restRequest(
      'https://api.linkedin.com/rest/videos?action=finalizeUpload',
      accessToken,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          finalizeUploadRequest: {
            video: initResp.value.video,
            uploadToken: initResp.value.uploadToken || '',
            uploadedPartIds,
          },
        }),
      }
    );

    return initResp.value.video;
  }

  public async publish(payload: PublishPayload): Promise<PublishResult> {
    const { externalAccountId, accessToken, caption, media } = payload;
    const authorUrn = externalAccountId.startsWith('urn:li:organization:')
      ? externalAccountId
      : `urn:li:organization:${externalAccountId}`;

    const images = media.filter((m) => m.mediaType === MediaType.IMAGE);
    const videos = media.filter((m) => m.mediaType === MediaType.VIDEO);

    const postBody: Record<string, any> = {
      author: authorUrn,
      commentary: caption,
      visibility: 'PUBLIC',
      distribution: {
        feedDistribution: 'MAIN_FEED',
        targetEntities: [],
        thirdPartyDistributionChannels: [],
      },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    };

    if (videos.length > 0) {
      const videoUrn = await this.uploadVideo(
        authorUrn,
        accessToken,
        videos[0].url,
        videos[0].fileSizeBytes
      );
      postBody.content = {
        media: {
          title: videos[0].altText || 'Video',
          id: videoUrn,
        },
      };
    } else if (images.length === 1) {
      const imageUrn = await this.uploadImage(
        authorUrn,
        accessToken,
        images[0].url,
        images[0].mimeType
      );
      postBody.content = {
        media: {
          altText: images[0].altText || '',
          id: imageUrn,
        },
      };
    } else if (images.length > 1) {
      const uploadedImages: Array<{ id: string; altText?: string }> = [];
      for (const img of images) {
        const imageUrn = await this.uploadImage(authorUrn, accessToken, img.url, img.mimeType);
        uploadedImages.push({ id: imageUrn, altText: img.altText || '' });
      }
      postBody.content = {
        multiImage: { images: uploadedImages },
      };
    }

    const { data, headers } = await this.restRequest<Record<string, any>>(
      'https://api.linkedin.com/rest/posts',
      accessToken,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postBody),
      }
    );

    const postUrn = headers.get('x-restli-id') || data?.id || '';
    if (!postUrn) {
      throw new PlatformApiError({
        platform: this.platform,
        category: 'TRANSIENT_ERROR',
        message: 'LinkedIn Posts API succeeded without returning x-restli-id post URN.',
        rawResponse: data,
      });
    }

    return {
      externalPostId: postUrn,
      externalPostUrl: `https://www.linkedin.com/feed/update/${encodeURIComponent(postUrn)}/`,
      rawResponse: { postUrn, body: data },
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
    const orgUrn = params.externalAccountId.startsWith('urn:li:organization:')
      ? params.externalAccountId
      : `urn:li:organization:${params.externalAccountId}`;

    let followersCount: number | null = null;
    try {
      const { data } = await this.restRequest<{ firstDegreeSize?: number }>(
        `https://api.linkedin.com/rest/networkSizes/${encodeURIComponent(orgUrn)}?edgeType=CompanyFollowedByMember`,
        params.accessToken
      );
      raw.networkSize = data;
      if (typeof data.firstDegreeSize === 'number') {
        followersCount = data.firstDegreeSize;
      }
    } catch {
      unavailableMetrics.push('followersCount');
    }

    let impressions: number | null = null;
    let reach: number | null = null;
    let likes: number | null = null;
    let comments: number | null = null;
    let shares: number | null = null;
    let clicks: number | null = null;
    let engagement: number | null = null;
    let engagementRate: number | null = null;

    try {
      const timeRange = `(start:${params.since.getTime()},end:${params.until.getTime()})`;
      const url = `https://api.linkedin.com/rest/organizationalEntityShareStatistics?q=organizationalEntity&organizationalEntity=${encodeURIComponent(orgUrn)}&timeIntervals.timeGranularityType=DAY&timeIntervals.timeRange=${timeRange}`;
      const { data } = await this.restRequest<{ elements?: Array<Record<string, any>> }>(
        url,
        params.accessToken
      );
      raw.shareStats = data;

      if (Array.isArray(data.elements) && data.elements.length > 0) {
        let impSum = 0;
        let uniqSum = 0;
        let likeSum = 0;
        let commentSum = 0;
        let shareSum = 0;
        let clickSum = 0;
        let hasUniq = false;

        for (const el of data.elements) {
          const stats = el.totalShareStatistics || {};
          impSum += Number(stats.impressionCount || 0);
          if (stats.uniqueImpressionsCount !== undefined) {
            uniqSum += Number(stats.uniqueImpressionsCount || 0);
            hasUniq = true;
          }
          likeSum += Number(stats.likeCount || 0);
          commentSum += Number(stats.commentCount || 0);
          shareSum += Number(stats.shareCount || 0);
          clickSum += Number(stats.clickCount || 0);
        }

        impressions = impSum;
        reach = hasUniq ? uniqSum : null;
        likes = likeSum;
        comments = commentSum;
        shares = shareSum;
        clicks = clickSum;
        engagement = likeSum + commentSum + shareSum + clickSum;
        engagementRate =
          impressions > 0 ? Number(((engagement / impressions) * 100).toFixed(2)) : null;
      }
    } catch (err) {
      raw.shareStatsError = err instanceof Error ? err.message : String(err);
    }

    if (impressions === null) unavailableMetrics.push('impressions');
    if (reach === null) unavailableMetrics.push('reach');
    if (likes === null) unavailableMetrics.push('likes');
    if (comments === null) unavailableMetrics.push('comments');
    if (shares === null) unavailableMetrics.push('shares');
    if (clicks === null) unavailableMetrics.push('clicks');
    if (engagement === null) unavailableMetrics.push('engagement');
    unavailableMetrics.push('saves');

    return {
      metricDate: params.until,
      postsPublished: null,
      reach,
      impressions,
      likes,
      comments,
      shares,
      saves: null,
      clicks,
      engagement,
      engagementRate,
      followersCount,
      unavailableMetrics: Array.from(new Set(unavailableMetrics)),
      rawMetrics: raw,
    };
  }
}
