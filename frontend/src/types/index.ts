export type RoleCode =
  | 'SUPER_ADMIN'
  | 'AGENCY_ADMIN'
  | 'SOCIAL_MEDIA_MANAGER'
  | 'CONTENT_CREATOR'
  | 'CLIENT';

export type PlatformType = 'FACEBOOK' | 'INSTAGRAM' | 'LINKEDIN';

export type ConnectionStatus =
  | 'CONNECTED'
  | 'EXPIRED'
  | 'DISCONNECTED'
  | 'ERROR'
  | 'PERMISSION_ERROR';

export type PostStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'SCHEDULED'
  | 'PROCESSING'
  | 'PUBLISHED'
  | 'PARTIALLY_PUBLISHED'
  | 'FAILED'
  | 'CANCELLED';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  timezone: string;
  avatarUrl?: string | null;
  role: RoleCode;
  permissions: string[];
}

export interface ClientItem {
  id: string;
  clientCode: string;
  name: string;
  slug: string;
<<<<<<< HEAD
  city?: string | null;
  country?: string | null;
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  industry?: string | null;
  website?: string | null;
  contactName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  timezone: string;
  requiresClientApproval: boolean;
  notes?: string | null;
  isActive: boolean;
  createdAt: string;
  _count?: {
    socialAccounts: number;
    posts: number;
    clientUsers: number;
  };
}

export interface SocialAccountItem {
  id: string;
  clientId: string;
  platformType: PlatformType;
  accountType: string;
  externalAccountId: string;
  accountName: string;
  username?: string | null;
  profileUrl?: string | null;
  avatarUrl?: string | null;
  tokenExpiresAt?: string | null;
  connectionStatus: ConnectionStatus;
  lastError?: string | null;
  lastSyncedAt?: string | null;
  client?: { id: string; clientCode: string; name: string };
}

export interface PlatformSpec {
  code: PlatformType;
  displayName: string;
  apiVersion: string;
  maxCaptionLength: number;
  maxHashtags: number;
  allowsTextOnly: boolean;
  requiredScopes: string[];
  eligibilityNotes: string;
  appReviewNotes: string;
  configured: boolean;
<<<<<<< HEAD
  envTokenConfigured?: boolean;
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
}

export interface MediaFolder {
  id: string;
  clientId: string;
  parentId?: string | null;
  name: string;
  _count?: { assets: number; children: number };
}

export interface MediaAsset {
  id: string;
  clientId: string;
  folderId?: string | null;
  originalName: string;
  displayName: string;
  url: string;
  mimeType: string;
  mediaType: 'IMAGE' | 'VIDEO';
  fileSizeBytes: number;
  tags?: string[] | null;
  createdAt: string;
  folder?: { id: string; name: string } | null;
  client?: { id: string; clientCode: string; name: string };
}

export interface PostDestination {
  id: string;
  socialAccountId: string;
  platformType: PlatformType;
  customCaption?: string | null;
  customHashtags?: string[] | null;
  status: string;
  scheduledAt?: string | null;
  publishedAt?: string | null;
  externalPostId?: string | null;
  externalPostUrl?: string | null;
  lastError?: string | null;
  socialAccount?: {
    id: string;
    platformType: PlatformType;
    accountName: string;
    username?: string | null;
  };
}

export interface PostItem {
  id: string;
  clientId: string;
  title?: string | null;
  baseCaption: string;
  hashtags?: string[] | null;
  linkUrl?: string | null;
  status: PostStatus;
  approvalStatus: string;
  requiresApproval: boolean;
  scheduledAt?: string | null;
  publishedAt?: string | null;
  timezone: string;
  createdAt: string;
  client?: { id: string; clientCode: string; name: string; timezone?: string };
  createdBy?: { id: string; firstName: string; lastName: string };
  destinations: PostDestination[];
  media: Array<{
    id: string;
    sortOrder: number;
    altText?: string | null;
    mediaAsset: {
      id: string;
      url: string;
      mediaType: 'IMAGE' | 'VIDEO';
      displayName?: string;
    };
  }>;
}

export interface ApprovalItem {
  id: string;
  postId: string;
  clientId: string;
  stage: 'INTERNAL' | 'CLIENT';
  decision: 'PENDING' | 'APPROVED' | 'REJECTED';
  comments?: string | null;
  decidedAt?: string | null;
  createdAt: string;
  post?: {
    id: string;
    title?: string | null;
    baseCaption: string;
    status: string;
    scheduledAt?: string | null;
  };
  client?: { id: string; clientCode: string; name: string };
  requestedBy?: { id: string; firstName: string; lastName: string; email: string };
  reviewer?: { id: string; firstName: string; lastName: string; email: string } | null;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  client?: { id: string; clientCode: string; name: string } | null;
}

export interface DashboardSummary {
  cards: {
    totalClients: number;
    totalConnectedAccounts: number;
    totalScheduledPosts: number;
    publishedPosts: number;
    failedPosts: number;
    draftPosts: number;
    pendingApprovalPosts: number;
  };
  platformStats: Record<
    PlatformType,
    { scheduled: number; published: number; failed: number; draft: number; total: number }
  >;
  upcomingPosts: PostItem[];
  recentActivities: Array<{
    id: string;
    status: string;
    message: string;
    createdAt: string;
    post?: { id: string; title?: string | null };
    socialAccount?: { platformType: PlatformType; accountName: string };
  }>;
}

export interface AnalyticsReport {
  client: { id: string; clientCode: string; name: string; timezone: string };
  range: { from: string; to: string };
  summary: {
    postsPublished: number | null;
    reach: number | null;
    impressions: number | null;
    likes: number | null;
    comments: number | null;
    shares: number | null;
    saves: number | null;
    clicks: number | null;
    engagement: number | null;
  };
  unavailableSummaryFields: string[];
  platformBreakdown: Array<{
    platform: PlatformType;
    postsPublished: number | null;
    reach: number | null;
    impressions: number | null;
    likes: number | null;
    comments: number | null;
    shares: number | null;
    saves: number | null;
    clicks: number | null;
    engagement: number | null;
    unavailableMetrics: string[];
  }>;
  dateWise: Array<{
    date: string;
    postsPublished: number | null;
    reach: number | null;
    impressions: number | null;
    likes: number | null;
    comments: number | null;
    engagement: number | null;
  }>;
  unavailableNotes: string[];
}

export type NavPage =
  | 'dashboard'
<<<<<<< HEAD
  | 'inbox'
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  | 'clients'
  | 'accounts'
  | 'composer'
  | 'posts'
  | 'media'
  | 'calendar'
  | 'approvals'
  | 'analytics'
  | 'admin';
