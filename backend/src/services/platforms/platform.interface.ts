import { MediaType, PlatformType, SocialAccountType } from '@prisma/client';

export type PlatformErrorCategory =
  | 'RATE_LIMITED'
  | 'TOKEN_EXPIRED'
  | 'PERMISSION_ERROR'
  | 'VALIDATION_ERROR'
  | 'TRANSIENT_ERROR'
  | 'PERMANENT_ERROR';

export class PlatformApiError extends Error {
  public readonly platform: PlatformType;
  public readonly category: PlatformErrorCategory;
  public readonly httpStatus?: number;
  public readonly platformErrorCode?: string;
  public readonly retryable: boolean;
  public readonly retryAfterSeconds?: number;
  public readonly rawResponse?: unknown;

  constructor(params: {
    platform: PlatformType;
    category: PlatformErrorCategory;
    message: string;
    httpStatus?: number;
    platformErrorCode?: string;
    retryAfterSeconds?: number;
    rawResponse?: unknown;
  }) {
    super(params.message);
    this.platform = params.platform;
    this.category = params.category;
    this.httpStatus = params.httpStatus;
    this.platformErrorCode = params.platformErrorCode;
    this.retryAfterSeconds = params.retryAfterSeconds;
    this.rawResponse = params.rawResponse;
    this.retryable =
      params.category === 'RATE_LIMITED' || params.category === 'TRANSIENT_ERROR';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export interface DiscoveredSocialAccount {
  externalAccountId: string;
  accountType: SocialAccountType;
  accountName: string;
  username?: string | null;
  profileUrl?: string | null;
  avatarUrl?: string | null;
  accessToken: string;
  refreshToken?: string | null;
  tokenExpiresAt?: Date | null;
  scopes: string[];
  metadata?: Record<string, unknown>;
}

export interface PublishMediaItem {
  url: string;
  mimeType: string;
  mediaType: MediaType;
  altText?: string | null;
  fileSizeBytes: number;
}

export interface PublishPayload {
  externalAccountId: string;
  accessToken: string;
  caption: string;
  linkUrl?: string | null;
  media: PublishMediaItem[];
  idempotencyKey: string;
}

export interface PublishResult {
  externalPostId: string;
  externalPostUrl?: string | null;
  rawResponse: unknown;
}

export interface TokenRefreshResult {
  accessToken: string;
  refreshToken?: string | null;
  tokenExpiresAt?: Date | null;
}

export interface PlatformAnalyticsSnapshot {
  metricDate: Date;
  postsPublished: number | null;
  reach: number | null;
  impressions: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  clicks: number | null;
  engagement: number | null;
  engagementRate: number | null;
  followersCount: number | null;
  unavailableMetrics: string[];
  rawMetrics: unknown;
}

export interface SocialPlatformService {
  readonly platform: PlatformType;
  isConfigured(): boolean;
  buildAuthorizationUrl(state: string): string;
  handleOAuthCallback(code: string): Promise<DiscoveredSocialAccount[]>;
  refreshToken?(params: {
    accessToken: string;
    refreshToken?: string | null;
  }): Promise<TokenRefreshResult>;
  publish(payload: PublishPayload): Promise<PublishResult>;
  fetchAccountAnalytics(params: {
    externalAccountId: string;
    accessToken: string;
    since: Date;
    until: Date;
  }): Promise<PlatformAnalyticsSnapshot>;
}
