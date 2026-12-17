import type {
  AnalyticsReport,
  ApprovalItem,
  AuthUser,
  ClientItem,
  DashboardSummary,
  MediaAsset,
  MediaFolder,
  NotificationItem,
  PlatformSpec,
  PostItem,
  SocialAccountItem,
} from '../types';

const now = Date.now();
const dayMs = 24 * 3600 * 1000;
const isoOffset = (days: number) => new Date(now + days * dayMs).toISOString();

export const DEMO_USERS_MAP: Record<string, AuthUser> = {
  'admin@agency.local': {
    id: 'usr_admin',
    email: 'admin@agency.local',
    firstName: 'Agency',
    lastName: 'Admin',
    timezone: 'Asia/Kolkata',
    role: 'SUPER_ADMIN',
    permissions: [
      'clients:read', 'clients:write', 'clients:assign',
      'social_accounts:read', 'social_accounts:manage',
      'media:read', 'media:write', 'media:delete',
      'posts:read', 'posts:create', 'posts:schedule', 'posts:publish', 'posts:delete',
      'approvals:request', 'approvals:review',
      'analytics:read', 'analytics:sync', 'dashboard:read', 'ai:use',
      'users:read', 'users:manage', 'jobs:monitor', 'audit:read', 'settings:manage',
    ],
  },
  'arjun@agency.local': {
    id: 'usr_mgr',
    email: 'arjun@agency.local',
    firstName: 'Arjun',
    lastName: 'Mehta',
    timezone: 'Asia/Kolkata',
    role: 'SOCIAL_MEDIA_MANAGER',
    permissions: [
      'clients:read', 'clients:assign', 'social_accounts:read', 'social_accounts:manage',
      'media:read', 'media:write', 'media:delete',
      'posts:read', 'posts:create', 'posts:schedule', 'posts:publish', 'posts:delete',
      'approvals:request', 'approvals:review', 'analytics:read', 'analytics:sync',
      'dashboard:read', 'ai:use', 'jobs:monitor',
    ],
  },
  'divya@agency.local': {
    id: 'usr_creator',
    email: 'divya@agency.local',
    firstName: 'Divya',
    lastName: 'Nair',
    timezone: 'Asia/Kolkata',
    role: 'CONTENT_CREATOR',
    permissions: [
      'clients:read', 'social_accounts:read', 'media:read', 'media:write',
      'posts:read', 'posts:create', 'approvals:request', 'analytics:read', 'dashboard:read', 'ai:use',
    ],
  },
  'client@freshbrew.demo': {
    id: 'usr_client',
    email: 'client@freshbrew.demo',
    firstName: 'Karthik',
    lastName: 'Rajan',
    timezone: 'Asia/Kolkata',
    role: 'CLIENT',
    permissions: [
      'clients:read', 'social_accounts:read', 'media:read', 'posts:read',
      'approvals:review', 'analytics:read', 'dashboard:read',
    ],
  },
};

let activeDemoEmail = 'admin@agency.local';

const clientsStore: ClientItem[] = [
  {
    id: 'cl_1',
    clientCode: 'BR-001',
    name: 'Pumo Technovation Gandhipuram',
    slug: 'pumo-technovation-gandhipuram',
    city: 'Coimbatore',
    country: 'India',
    industry: 'Education & Technology',
    website: '',
    contactName: '',
    contactEmail: '',
    timezone: 'Asia/Kolkata',
    requiresClientApproval: false,
    notes: '',
    isActive: true,
    createdAt: isoOffset(-30),
    _count: { socialAccounts: 3, posts: 3, clientUsers: 3 },
  },
  {
    id: 'cl_2',
    clientCode: 'BR-002',
    name: 'Pumo Technovation Race Course',
    slug: 'pumo-technovation-race-course',
    city: 'Coimbatore',
    country: 'India',
    industry: 'Education & Technology',
    website: '',
    contactName: '',
    contactEmail: '',
    timezone: 'Asia/Kolkata',
    requiresClientApproval: false,
    notes: '',
    isActive: true,
    createdAt: isoOffset(-20),
    _count: { socialAccounts: 2, posts: 2, clientUsers: 2 },
  },
  {
    id: 'cl_3',
    clientCode: 'BR-003',
    name: 'Pumo Technovation Malumichampatti',
    slug: 'pumo-technovation-malumichampatti',
    city: 'Coimbatore',
    country: 'India',
    industry: 'Education & Technology',
    website: '',
    contactName: '',
    contactEmail: '',
    timezone: 'Asia/Kolkata',
    requiresClientApproval: false,
    notes: '',
    isActive: true,
    createdAt: isoOffset(-12),
    _count: { socialAccounts: 2, posts: 1, clientUsers: 2 },
  },
  ...[
    'Saravanampatti',
    'Thudiyalur',
    'Vadapalani',
    'Velacherry',
  ].map((area, index): ClientItem => ({
    id: `cl_${index + 4}`,
    clientCode: `BR-00${index + 4}`,
    name: `Pumo Technovation ${area}`,
    slug: `pumo-technovation-${area.toLowerCase()}`,
    city: area === 'Vadapalani' || area === 'Velacherry' ? 'Chennai' : 'Coimbatore',
    country: 'India',
    industry: 'Education & Technology',
    website: '',
    contactName: '',
    contactEmail: '',
    timezone: 'Asia/Kolkata',
    requiresClientApproval: false,
    notes: '',
    isActive: true,
    createdAt: isoOffset(-8 + index),
    _count: { socialAccounts: 0, posts: 0, clientUsers: 0 },
  })),
];

const accountsStore: SocialAccountItem[] = [
  {
    id: 'acc_1',
    clientId: 'cl_1',
    platformType: 'FACEBOOK',
    accountType: 'FACEBOOK_PAGE',
    externalAccountId: 'fb_page_1001',
    accountName: 'Pumo Technovation Gandhipuram - Facebook',
    username: 'freshbrewcoffee',
    profileUrl: 'https://www.facebook.com/freshbrewcoffee',
    connectionStatus: 'CONNECTED',
    tokenExpiresAt: null,
    client: { id: 'cl_1', clientCode: 'BR-001', name: 'Pumo Technovation Gandhipuram' },
  },
  {
    id: 'acc_2',
    clientId: 'cl_1',
    platformType: 'INSTAGRAM',
    accountType: 'INSTAGRAM_BUSINESS',
    externalAccountId: 'ig_biz_1001',
    accountName: 'Pumo Technovation Gandhipuram - Instagram',
    username: 'freshbrew.roasters',
    profileUrl: 'https://www.instagram.com/freshbrew.roasters/',
    connectionStatus: 'CONNECTED',
    tokenExpiresAt: isoOffset(45),
    client: { id: 'cl_1', clientCode: 'BR-001', name: 'Pumo Technovation Gandhipuram' },
  },
  {
    id: 'acc_3',
    clientId: 'cl_1',
    platformType: 'LINKEDIN',
    accountType: 'LINKEDIN_ORGANIZATION',
    externalAccountId: 'li_org_1001',
    accountName: 'Pumo Technovation Gandhipuram - LinkedIn',
    username: 'freshbrew-roasters',
    profileUrl: 'https://www.linkedin.com/company/freshbrew-roasters',
    connectionStatus: 'CONNECTED',
    tokenExpiresAt: isoOffset(4),
    client: { id: 'cl_1', clientCode: 'BR-001', name: 'Pumo Technovation Gandhipuram' },
  },
  {
    id: 'acc_4',
    clientId: 'cl_2',
    platformType: 'INSTAGRAM',
    accountType: 'INSTAGRAM_BUSINESS',
    externalAccountId: 'ig_biz_1002',
    accountName: 'Pumo Technovation Race Course - Instagram',
    username: 'novafit.athletics',
    profileUrl: 'https://www.instagram.com/novafit.athletics/',
    connectionStatus: 'CONNECTED',
    tokenExpiresAt: isoOffset(45),
    client: { id: 'cl_2', clientCode: 'BR-002', name: 'Pumo Technovation Race Course' },
  },
  {
    id: 'acc_5',
    clientId: 'cl_2',
    platformType: 'FACEBOOK',
    accountType: 'FACEBOOK_PAGE',
    externalAccountId: 'fb_page_1002',
    accountName: 'Pumo Technovation Race Course - Facebook',
    username: 'novafitglobal',
    profileUrl: 'https://www.facebook.com/novafitglobal',
    connectionStatus: 'EXPIRED',
    tokenExpiresAt: isoOffset(-2),
    lastError: 'Access token expired (Meta code 190) — reconnect via OAuth',
    client: { id: 'cl_2', clientCode: 'BR-002', name: 'Pumo Technovation Race Course' },
  },
  {
    id: 'acc_6',
    clientId: 'cl_3',
    platformType: 'LINKEDIN',
    accountType: 'LINKEDIN_ORGANIZATION',
    externalAccountId: 'li_org_1003',
    accountName: 'Pumo Technovation Malumichampatti - LinkedIn',
    username: 'cloudscale-analytics',
    profileUrl: 'https://www.linkedin.com/company/cloudscale-analytics',
    connectionStatus: 'CONNECTED',
    tokenExpiresAt: isoOffset(45),
    client: { id: 'cl_3', clientCode: 'BR-003', name: 'Pumo Technovation Malumichampatti' },
  },
  {
    id: 'acc_7',
    clientId: 'cl_3',
    platformType: 'FACEBOOK',
    accountType: 'FACEBOOK_PAGE',
    externalAccountId: 'fb_page_1003',
    accountName: 'Pumo Technovation Malumichampatti - Facebook',
    username: 'cloudscaleplatform',
    profileUrl: 'https://www.facebook.com/cloudscaleplatform',
    connectionStatus: 'CONNECTED',
    tokenExpiresAt: null,
    client: { id: 'cl_3', clientCode: 'BR-003', name: 'Pumo Technovation Malumichampatti' },
  },
];

const foldersStore: MediaFolder[] = [
  { id: 'fld_1', clientId: 'cl_1', name: 'Winter Launch', _count: { assets: 2, children: 0 } },
  { id: 'fld_2', clientId: 'cl_2', name: 'Sprint 2026', _count: { assets: 1, children: 0 } },
  { id: 'fld_3', clientId: 'cl_3', name: 'Product Releases', _count: { assets: 1, children: 0 } },
];

const mediaStore: MediaAsset[] = [
  {
    id: 'med_1',
    clientId: 'cl_1',
    folderId: 'fld_1',
    originalName: 'espresso-pour-hero.jpg',
    displayName: 'Winter Espresso Hero Banner',
    url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=900&q=80',
    mimeType: 'image/jpeg',
    mediaType: 'IMAGE',
    fileSizeBytes: 842100,
    createdAt: isoOffset(-6),
    folder: { id: 'fld_1', name: 'Winter Launch' },
  },
  {
    id: 'med_2',
    clientId: 'cl_1',
    folderId: 'fld_1',
    originalName: 'latte-art.jpg',
    displayName: 'Artisan Latte Art Close-Up',
    url: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=900&q=80',
    mimeType: 'image/jpeg',
    mediaType: 'IMAGE',
    fileSizeBytes: 615400,
    createdAt: isoOffset(-5),
    folder: { id: 'fld_1', name: 'Winter Launch' },
  },
  {
    id: 'med_3',
    clientId: 'cl_2',
    folderId: 'fld_2',
    originalName: 'runner-track.jpg',
    displayName: 'NovaFit Sprint Collection 2026',
    url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900&q=80',
    mimeType: 'image/jpeg',
    mediaType: 'IMAGE',
    fileSizeBytes: 912300,
    createdAt: isoOffset(-4),
    folder: { id: 'fld_2', name: 'Sprint 2026' },
  },
  {
    id: 'med_4',
    clientId: 'cl_3',
    folderId: 'fld_3',
    originalName: 'cloudscale-v4.png',
    displayName: 'CloudScale v4.2 Release Card',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&q=80',
    mimeType: 'image/png',
    mediaType: 'IMAGE',
    fileSizeBytes: 510200,
    createdAt: isoOffset(-3),
    folder: { id: 'fld_3', name: 'Product Releases' },
  },
];

const postsStore: PostItem[] = [
  {
    id: 'post_1',
    clientId: 'cl_1',
    title: 'Winter Single-Origin Roast Launch',
    baseCaption:
      'Introducing our Winter Single-Origin Chikmagalur Roast — rich dark chocolate notes with a crisp citrus finish. Available in cafes & online today!',
    hashtags: ['#FreshBrew', '#SpecialtyCoffee', '#WinterRoast'],
    status: 'PUBLISHED',
    approvalStatus: 'APPROVED',
    requiresApproval: true,
    scheduledAt: isoOffset(-3),
    publishedAt: isoOffset(-3),
    timezone: 'Asia/Kolkata',
    createdAt: isoOffset(-4),
    client: { id: 'cl_1', clientCode: 'BR-001', name: 'Pumo Technovation Gandhipuram' },
    destinations: [
      { id: 'd_1', socialAccountId: 'acc_1', platformType: 'FACEBOOK', status: 'PUBLISHED', socialAccount: { id: 'acc_1', platformType: 'FACEBOOK', accountName: 'Pumo Technovation Gandhipuram - Facebook' } },
      { id: 'd_2', socialAccountId: 'acc_2', platformType: 'INSTAGRAM', status: 'PUBLISHED', socialAccount: { id: 'acc_2', platformType: 'INSTAGRAM', accountName: 'Pumo Technovation Gandhipuram - Instagram' } },
    ],
    media: [{ id: 'pm_1', sortOrder: 0, mediaAsset: { id: 'med_1', url: mediaStore[0].url, mediaType: 'IMAGE' } }],
  },
  {
    id: 'post_2',
    clientId: 'cl_1',
    title: 'Weekend Barista Masterclass Invite',
    baseCaption:
      'Join our Head Roaster this Saturday at 11 AM for a live pour-over & latte art masterclass. Limited 20 seats — RSVP via link in bio!',
    hashtags: ['#BaristaLife', '#LatteArt', '#WeekendWorkshop'],
    status: 'SCHEDULED',
    approvalStatus: 'APPROVED',
    requiresApproval: true,
    scheduledAt: isoOffset(1),
    timezone: 'Asia/Kolkata',
    createdAt: isoOffset(-1),
    client: { id: 'cl_1', clientCode: 'BR-001', name: 'Pumo Technovation Gandhipuram' },
    destinations: [
      { id: 'd_3', socialAccountId: 'acc_2', platformType: 'INSTAGRAM', status: 'SCHEDULED', socialAccount: { id: 'acc_2', platformType: 'INSTAGRAM', accountName: 'Pumo Technovation Gandhipuram - Instagram' } },
      { id: 'd_4', socialAccountId: 'acc_3', platformType: 'LINKEDIN', status: 'SCHEDULED', socialAccount: { id: 'acc_3', platformType: 'LINKEDIN', accountName: 'Pumo Technovation Gandhipuram - LinkedIn' } },
    ],
    media: [{ id: 'pm_2', sortOrder: 0, mediaAsset: { id: 'med_2', url: mediaStore[1].url, mediaType: 'IMAGE' } }],
  },
  {
    id: 'post_3',
    clientId: 'cl_1',
    title: 'Festive Gift Hamper Pre-Orders',
    baseCaption:
      'Curated festive coffee gift hampers are now open for corporate & family pre-orders. Custom roast cards included!',
    hashtags: ['#CorporateGifting', '#FreshBrewHampers'],
    status: 'PENDING_APPROVAL',
    approvalStatus: 'PENDING',
    requiresApproval: true,
    scheduledAt: isoOffset(3),
    timezone: 'Asia/Kolkata',
    createdAt: isoOffset(0),
    client: { id: 'cl_1', clientCode: 'BR-001', name: 'Pumo Technovation Gandhipuram' },
    destinations: [
      { id: 'd_5', socialAccountId: 'acc_1', platformType: 'FACEBOOK', status: 'PENDING_APPROVAL', socialAccount: { id: 'acc_1', platformType: 'FACEBOOK', accountName: 'Pumo Technovation Gandhipuram - Facebook' } },
      { id: 'd_6', socialAccountId: 'acc_2', platformType: 'INSTAGRAM', status: 'PENDING_APPROVAL', socialAccount: { id: 'acc_2', platformType: 'INSTAGRAM', accountName: 'Pumo Technovation Gandhipuram - Instagram' } },
    ],
    media: [{ id: 'pm_3', sortOrder: 0, mediaAsset: { id: 'med_1', url: mediaStore[0].url, mediaType: 'IMAGE' } }],
  },
  {
    id: 'post_4',
    clientId: 'cl_2',
    title: 'NovaFit Sprint 2026 Drop',
    baseCaption:
      'Engineered for sub-4 minute kilometers. The NovaFit AeroSprint 2026 line drops worldwide today.',
    hashtags: ['#NovaFit', '#AeroSprint'],
    status: 'PARTIALLY_PUBLISHED',
    approvalStatus: 'NOT_REQUIRED',
    requiresApproval: false,
    scheduledAt: isoOffset(-1),
    publishedAt: isoOffset(-1),
    timezone: 'America/New_York',
    createdAt: isoOffset(-2),
    client: { id: 'cl_2', clientCode: 'BR-002', name: 'Pumo Technovation Race Course' },
    destinations: [
      { id: 'd_7', socialAccountId: 'acc_4', platformType: 'INSTAGRAM', status: 'PUBLISHED', socialAccount: { id: 'acc_4', platformType: 'INSTAGRAM', accountName: 'Pumo Technovation Race Course - Instagram' } },
      { id: 'd_8', socialAccountId: 'acc_5', platformType: 'FACEBOOK', status: 'FAILED', lastError: 'Meta Error 190: Token Expired', socialAccount: { id: 'acc_5', platformType: 'FACEBOOK', accountName: 'Pumo Technovation Race Course - Facebook' } },
    ],
    media: [{ id: 'pm_4', sortOrder: 0, mediaAsset: { id: 'med_3', url: mediaStore[2].url, mediaType: 'IMAGE' } }],
  },
  {
    id: 'post_5',
    clientId: 'cl_3',
    title: 'CloudScale v4.2 Real-Time Pipeline Benchmark',
    baseCaption:
      'How our engineering team cut p99 query latency by 62% in CloudScale v4.2 — read the full architecture benchmark report.',
    hashtags: ['#CloudScale', '#DataEngineering', '#B2BSaaS'],
    status: 'SCHEDULED',
    approvalStatus: 'APPROVED',
    requiresApproval: true,
    scheduledAt: isoOffset(2),
    timezone: 'UTC',
    createdAt: isoOffset(-1),
    client: { id: 'cl_3', clientCode: 'BR-003', name: 'Pumo Technovation Malumichampatti' },
    destinations: [
      { id: 'd_9', socialAccountId: 'acc_6', platformType: 'LINKEDIN', status: 'SCHEDULED', socialAccount: { id: 'acc_6', platformType: 'LINKEDIN', accountName: 'Pumo Technovation Malumichampatti - LinkedIn' } },
      { id: 'd_10', socialAccountId: 'acc_7', platformType: 'FACEBOOK', status: 'SCHEDULED', socialAccount: { id: 'acc_7', platformType: 'FACEBOOK', accountName: 'Pumo Technovation Malumichampatti - Facebook' } },
    ],
    media: [{ id: 'pm_5', sortOrder: 0, mediaAsset: { id: 'med_4', url: mediaStore[3].url, mediaType: 'IMAGE' } }],
  },
  {
    id: 'post_6',
    clientId: 'cl_2',
    title: 'Q1 Athlete Spotlight Draft',
    baseCaption: 'Meet the marathoners pushing boundaries every morning at 5 AM.',
    hashtags: ['#AthleteSpotlight', '#NovaFitCommunity'],
    status: 'DRAFT',
    approvalStatus: 'NOT_REQUIRED',
    requiresApproval: false,
    scheduledAt: null,
    timezone: 'America/New_York',
    createdAt: isoOffset(0),
    client: { id: 'cl_2', clientCode: 'BR-002', name: 'Pumo Technovation Race Course' },
    destinations: [
      { id: 'd_11', socialAccountId: 'acc_4', platformType: 'INSTAGRAM', status: 'DRAFT', socialAccount: { id: 'acc_4', platformType: 'INSTAGRAM', accountName: 'Pumo Technovation Race Course - Instagram' } },
    ],
    media: [],
  },
];

const approvalsStore: ApprovalItem[] = [
  {
    id: 'app_1',
    postId: 'post_3',
    clientId: 'cl_1',
    stage: 'CLIENT',
    decision: 'PENDING',
    createdAt: isoOffset(0),
    post: { id: 'post_3', title: postsStore[2].title, baseCaption: postsStore[2].baseCaption, status: 'PENDING_APPROVAL', scheduledAt: postsStore[2].scheduledAt },
    client: { id: 'cl_1', clientCode: 'BR-001', name: 'Pumo Technovation Gandhipuram' },
    requestedBy: { id: 'usr_creator', firstName: 'Divya', lastName: 'Nair', email: 'divya@agency.local' },
  },
  {
    id: 'app_2',
    postId: 'post_1',
    clientId: 'cl_1',
    stage: 'CLIENT',
    decision: 'APPROVED',
    comments: 'Looks crisp and on-brand! Approved for launch.',
    decidedAt: isoOffset(-4),
    createdAt: isoOffset(-4),
    post: { id: 'post_1', title: postsStore[0].title, baseCaption: postsStore[0].baseCaption, status: 'PUBLISHED', scheduledAt: postsStore[0].scheduledAt },
    client: { id: 'cl_1', clientCode: 'BR-001', name: 'Pumo Technovation Gandhipuram' },
    requestedBy: { id: 'usr_creator', firstName: 'Divya', lastName: 'Nair', email: 'divya@agency.local' },
    reviewer: { id: 'usr_client', firstName: 'Karthik', lastName: 'Rajan', email: 'client@freshbrew.demo' },
  },
];

const notificationsStore: NotificationItem[] = [
  {
    id: 'not_1',
    type: 'APPROVAL_REQUESTED',
    title: 'Post awaiting branch approval',
    message: 'Divya Nair submitted "Festive Gift Hamper Pre-Orders" for approval.',
    isRead: false,
    createdAt: isoOffset(0),
  },
  {
    id: 'not_2',
    type: 'TOKEN_EXPIRED',
    title: 'Facebook Page token expired (Race Course)',
    message: 'A scheduled post failed on Facebook for Pumo Technovation Race Course. Reconnect via Meta OAuth.',
    isRead: false,
    createdAt: isoOffset(-1),
  },
  {
    id: 'not_3',
    type: 'PUBLISH_SUCCESS',
    title: 'Post published to Facebook & Instagram',
    message: '"Winter Single-Origin Roast Launch" was published to 2 accounts.',
    isRead: true,
    createdAt: isoOffset(-3),
  },
];

const PLATFORMS_META: PlatformSpec[] = [
  {
    code: 'FACEBOOK',
    displayName: 'Facebook Pages',
    apiVersion: 'v22.0',
    maxCaptionLength: 63206,
    maxHashtags: 30,
    allowsTextOnly: true,
    requiredScopes: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'read_insights'],
    eligibilityNotes: 'Only Facebook Pages with CREATE_CONTENT or MANAGE task are supported. Uses Page Access Tokens.',
    appReviewNotes: 'Requires Meta App Review for external client Pages.',
    configured: false,
  },
  {
    code: 'INSTAGRAM',
    displayName: 'Instagram Professional',
    apiVersion: 'v22.0',
    maxCaptionLength: 2200,
    maxHashtags: 30,
    allowsTextOnly: false,
    requiredScopes: ['instagram_basic', 'instagram_content_publish', 'instagram_manage_insights'],
    eligibilityNotes: 'Instagram Business/Creator accounts linked to a Facebook Page. Media required.',
    appReviewNotes: 'Requires Meta App Review & rolling 24h quota check.',
    configured: false,
  },
  {
    code: 'LINKEDIN',
    displayName: 'LinkedIn Pages',
    apiVersion: '202511',
    maxCaptionLength: 3000,
    maxHashtags: 30,
    allowsTextOnly: true,
    requiredScopes: ['r_organization_social', 'w_organization_social', 'rw_organization_admin'],
    eligibilityNotes: 'LinkedIn Organization Pages via urn:li:organization:{id} for approved admins.',
    appReviewNotes: 'Requires LinkedIn Community Management API approval.',
    configured: false,
  },
];

function getVisibleClients() {
  const user = DEMO_USERS_MAP[activeDemoEmail] || DEMO_USERS_MAP['admin@agency.local'];
  if (user.role === 'CLIENT') return clientsStore.filter((c) => c.id === 'cl_1');
  return clientsStore;
}

export function handleDemoFallback<T = any>(path: string, options: RequestInit = {}): { success: boolean; message: string; data: T; meta?: any } {
  const method = (options.method || 'GET').toUpperCase();
  const [cleanPath, queryStr] = path.split('?');
  const params = new URLSearchParams(queryStr || '');
  const body = typeof options.body === 'string' ? JSON.parse(options.body || '{}') : {};
  const visibleClients = getVisibleClients();
  const visibleIds = new Set(visibleClients.map((c) => c.id));
  const filterCid = params.get('clientId');

  // Auth
  if (cleanPath === '/auth/login' && method === 'POST') {
    const email = (body.email || 'admin@agency.local').toLowerCase();
    activeDemoEmail = DEMO_USERS_MAP[email] ? email : 'admin@agency.local';
    return {
      success: true,
      message: 'Demo login successful',
      data: { user: DEMO_USERS_MAP[activeDemoEmail], accessToken: 'demo_token', refreshToken: 'demo_refresh' } as any,
    };
  }
  if (cleanPath === '/auth/me') {
    return { success: true, message: 'Success', data: (DEMO_USERS_MAP[activeDemoEmail] || DEMO_USERS_MAP['admin@agency.local']) as any };
  }
  if (cleanPath === '/auth/logout') {
    return { success: true, message: 'Logged out', data: null as any };
  }

  // Dashboard
  if (cleanPath === '/dashboard/summary') {
    const scopedPosts = postsStore.filter((p) => visibleIds.has(p.clientId) && (!filterCid || p.clientId === filterCid));
    const scopedAccounts = accountsStore.filter((a) => visibleIds.has(a.clientId) && (!filterCid || a.clientId === filterCid));
    const platformStats: DashboardSummary['platformStats'] = {
      FACEBOOK: { scheduled: 0, published: 0, failed: 0, draft: 0, total: 0 },
      INSTAGRAM: { scheduled: 0, published: 0, failed: 0, draft: 0, total: 0 },
      LINKEDIN: { scheduled: 0, published: 0, failed: 0, draft: 0, total: 0 },
    };
    for (const p of scopedPosts) {
      for (const d of p.destinations) {
        const b = platformStats[d.platformType];
        b.total++;
        if (d.status === 'PUBLISHED') b.published++;
        if (d.status === 'SCHEDULED') b.scheduled++;
        if (d.status === 'FAILED') b.failed++;
        if (d.status === 'DRAFT') b.draft++;
      }
    }
    const summary: DashboardSummary = {
      cards: {
        totalClients: filterCid ? 1 : visibleClients.length,
        totalConnectedAccounts: scopedAccounts.filter((a) => a.connectionStatus === 'CONNECTED').length,
        totalScheduledPosts: scopedPosts.filter((p) => p.status === 'SCHEDULED').length,
        publishedPosts: scopedPosts.filter((p) => p.status === 'PUBLISHED' || p.status === 'PARTIALLY_PUBLISHED').length,
        failedPosts: scopedPosts.filter((p) => p.status === 'FAILED').length,
        draftPosts: scopedPosts.filter((p) => p.status === 'DRAFT').length,
        pendingApprovalPosts: scopedPosts.filter((p) => p.status === 'PENDING_APPROVAL').length,
      },
      platformStats,
      upcomingPosts: scopedPosts.filter((p) => p.status === 'SCHEDULED'),
      recentActivities: [
        {
          id: 'act_1',
          status: 'SUCCEEDED',
          message: 'Published successfully to FACEBOOK & INSTAGRAM',
          createdAt: isoOffset(-3),
          post: { id: 'post_1', title: 'Winter Single-Origin Roast Launch' },
          socialAccount: { platformType: 'INSTAGRAM', accountName: 'Pumo Technovation Gandhipuram - Instagram' },
        },
        {
          id: 'act_2',
          status: 'TOKEN_EXPIRED',
          message: 'Meta code 190: Page access token expired on Pumo Technovation Race Course - Facebook',
          createdAt: isoOffset(-1),
          post: { id: 'post_4', title: 'NovaFit Sprint 2026 Drop' },
          socialAccount: { platformType: 'FACEBOOK', accountName: 'Pumo Technovation Race Course - Facebook' },
        },
      ],
    };
    return { success: true, message: 'Success', data: summary as any };
  }

  // Clients
  if (cleanPath === '/clients' && method === 'GET') {
    return { success: true, message: 'Success', data: visibleClients as any };
  }
  if (cleanPath === '/clients' && method === 'POST') {
    const created: ClientItem = {
      id: `cl_${Date.now()}`,
      clientCode: `BR-${String(clientsStore.length + 1).padStart(3, '0')}`,
      name: body.name,
      slug: `${String(body.name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      city: body.city,
      country: body.country,
      industry: body.industry || 'Digital Marketing',
      website: body.website || null,
      contactName: body.contactName || null,
      contactEmail: body.contactEmail || null,
      timezone: body.timezone || 'Asia/Kolkata',
      requiresClientApproval: Boolean(body.requiresClientApproval),
      notes: body.notes || null,
      isActive: true,
      createdAt: new Date().toISOString(),
      _count: { socialAccounts: 0, posts: 0, clientUsers: 1 },
    };
    clientsStore.unshift(created);
    return { success: true, message: 'Branch created', data: created as any };
  }
  if (cleanPath.startsWith('/clients/') && method === 'PATCH') {
    const [, , clientId, action] = cleanPath.split('/');
    const branch = clientsStore.find((client) => client.id === clientId);
    if (!branch) {
      return { success: false, message: 'Branch not found', data: null as T };
    }

    if (action === 'activate' || action === 'deactivate') {
      branch.isActive = action === 'activate';
    } else {
      Object.assign(branch, {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.city !== undefined && { city: body.city }),
        ...(body.country !== undefined && { country: body.country }),
        ...(body.industry !== undefined && { industry: body.industry }),
        ...(body.website !== undefined && { website: body.website }),
        ...(body.contactName !== undefined && { contactName: body.contactName }),
        ...(body.contactEmail !== undefined && { contactEmail: body.contactEmail }),
        ...(body.timezone !== undefined && { timezone: body.timezone }),
        ...(body.requiresClientApproval !== undefined && {
          requiresClientApproval: body.requiresClientApproval,
        }),
        ...(body.notes !== undefined && { notes: body.notes }),
      });
    }
    return { success: true, message: 'Branch updated', data: branch as T };
  }
  if (cleanPath.startsWith('/clients/') && method === 'GET') {
    const cid = cleanPath.split('/')[2];
    const c = clientsStore.find((x) => x.id === cid) || clientsStore[0];
    return {
      success: true,
      message: 'Success',
      data: {
        ...c,
        socialAccounts: accountsStore.filter((a) => a.clientId === c.id),
        clientUsers: [
          { id: 'cu_1', accessLevel: 'MANAGER', user: DEMO_USERS_MAP['arjun@agency.local'] },
          { id: 'cu_2', accessLevel: 'CREATOR', user: DEMO_USERS_MAP['divya@agency.local'] },
        ],
      } as any,
    };
  }

  // Social Accounts
  if (cleanPath === '/social-accounts/platforms') {
    return { success: true, message: 'Success', data: PLATFORMS_META as any };
  }
  if (cleanPath === '/social-accounts' && method === 'GET') {
    const items = accountsStore.filter((a) => visibleIds.has(a.clientId) && (!filterCid || a.clientId === filterCid));
    return { success: true, message: 'Success', data: items as any };
  }

  // Media
  if (cleanPath === '/media/folders' && method === 'GET') {
    const items = foldersStore.filter((f) => !filterCid || f.clientId === filterCid);
    return { success: true, message: 'Success', data: items as any };
  }
  if (cleanPath === '/media/folders' && method === 'POST') {
    const f: MediaFolder = { id: `fld_${Date.now()}`, clientId: body.clientId, name: body.name, _count: { assets: 0, children: 0 } };
    foldersStore.push(f);
    return { success: true, message: 'Folder created', data: f as any };
  }
  if (cleanPath === '/media' && method === 'GET') {
    const items = mediaStore.filter((m) => visibleIds.has(m.clientId) && (!filterCid || m.clientId === filterCid));
    return { success: true, message: 'Success', data: items as any };
  }

  // Posts & Calendar
  if (cleanPath === '/posts' && method === 'GET') {
    const st = params.get('status');
    const items = postsStore.filter(
      (p) => visibleIds.has(p.clientId) && (!filterCid || p.clientId === filterCid) && (!st || p.status === st)
    );
    return { success: true, message: 'Success', data: items as any };
  }
  if (cleanPath === '/posts' && method === 'POST') {
    const client = clientsStore.find((c) => c.id === body.clientId) || clientsStore[0];
    const dests = (body.destinations || []).map((d: any, i: number) => {
      const acc = accountsStore.find((a) => a.id === d.socialAccountId) || accountsStore[0];
      return {
        id: `d_${Date.now()}_${i}`,
        socialAccountId: acc.id,
        platformType: acc.platformType,
        status: body.action === 'schedule' ? 'SCHEDULED' : body.action === 'submit_for_approval' ? 'PENDING_APPROVAL' : 'DRAFT',
        socialAccount: { id: acc.id, platformType: acc.platformType, accountName: acc.accountName },
      };
    });
    const newPost: PostItem = {
      id: `post_${Date.now()}`,
      clientId: client.id,
      title: body.title || 'New Campaign Post',
      baseCaption: body.baseCaption || '',
      hashtags: body.hashtags || [],
      status: body.action === 'schedule' ? 'SCHEDULED' : body.action === 'submit_for_approval' ? 'PENDING_APPROVAL' : 'DRAFT',
      approvalStatus: body.action === 'submit_for_approval' ? 'PENDING' : 'NOT_REQUIRED',
      requiresApproval: client.requiresClientApproval,
      scheduledAt: body.scheduledAt || null,
      timezone: client.timezone,
      createdAt: new Date().toISOString(),
      client: { id: client.id, clientCode: client.clientCode, name: client.name },
      destinations: dests,
      media: (body.media || []).map((m: any, idx: number) => {
        const asset = mediaStore.find((x) => x.id === m.mediaAssetId) || mediaStore[0];
        return { id: `pm_${Date.now()}_${idx}`, sortOrder: idx, mediaAsset: { id: asset.id, url: asset.url, mediaType: asset.mediaType } };
      }),
    };
    postsStore.unshift(newPost);
    return { success: true, message: 'Post created', data: newPost as any };
  }
  if (cleanPath === '/calendar') {
    const items = postsStore.filter(
      (p) => visibleIds.has(p.clientId) && (!filterCid || p.clientId === filterCid) && (p.scheduledAt || p.publishedAt)
    );
    return {
      success: true,
      message: 'Success',
      data: { view: params.get('view') || 'month', timezone: 'Asia/Kolkata', range: { from: isoOffset(-15), to: isoOffset(15) }, items } as any,
    };
  }

  // Approvals
  if (cleanPath === '/approvals' && method === 'GET') {
    const dec = params.get('decision');
    const items = approvalsStore.filter((a) => visibleIds.has(a.clientId) && (!filterCid || a.clientId === filterCid) && (!dec || a.decision === dec));
    return { success: true, message: 'Success', data: items as any, meta: { total: items.length } };
  }
  if (cleanPath.startsWith('/approvals/') && method === 'POST') {
    const [, , id, action] = cleanPath.split('/');
    const target = approvalsStore.find((a) => a.id === id);
    if (target) {
      target.decision = action === 'approve' ? 'APPROVED' : 'REJECTED';
      target.comments = body.comments || null;
      target.decidedAt = new Date().toISOString();
    }
    return { success: true, message: 'Updated', data: target as any };
  }

  // Notifications
  if (cleanPath === '/notifications') {
    return {
      success: true,
      message: 'Success',
      data: notificationsStore as any,
      meta: { unreadCount: notificationsStore.filter((n) => !n.isRead).length },
    };
  }

  // Analytics
  if (cleanPath.startsWith('/analytics/clients/')) {
    const cid = cleanPath.split('/')[3];
    const client = clientsStore.find((c) => c.id === cid) || clientsStore[0];
    const report: AnalyticsReport = {
      client: { id: client.id, clientCode: client.clientCode, name: client.name, timezone: client.timezone },
      range: { from: isoOffset(-30).slice(0, 10), to: isoOffset(0).slice(0, 10) },
      summary: {
        postsPublished: 6,
        reach: 15110,
        impressions: 21740,
        likes: 1268,
        comments: 115,
        shares: 19,
        saves: 245,
        clicks: 215,
        engagement: 2274,
      },
      unavailableSummaryFields: [],
      platformBreakdown: [
        { platform: 'FACEBOOK', postsPublished: 2, reach: 4250, impressions: 6180, likes: null, comments: null, shares: null, saves: null, clicks: null, engagement: 412, unavailableMetrics: ['likes', 'comments', 'shares', 'saves', 'clicks'] },
        { platform: 'INSTAGRAM', postsPublished: 3, reach: 8920, impressions: 12440, likes: 1120, comments: 94, shares: null, saves: 245, clicks: null, engagement: 1459, unavailableMetrics: ['shares', 'clicks'] },
        { platform: 'LINKEDIN', postsPublished: 1, reach: 1940, impressions: 3120, likes: 148, comments: 21, shares: 19, saves: null, clicks: 215, engagement: 403, unavailableMetrics: ['saves'] },
      ],
      dateWise: [
        { date: isoOffset(-6).slice(0, 10), postsPublished: 1, reach: 2400, impressions: 3500, likes: 210, comments: 18, engagement: 320 },
        { date: isoOffset(-4).slice(0, 10), postsPublished: 2, reach: 4850, impressions: 6900, likes: 430, comments: 41, engagement: 680 },
        { date: isoOffset(-2).slice(0, 10), postsPublished: 2, reach: 5120, impressions: 7420, likes: 480, comments: 39, engagement: 871 },
        { date: isoOffset(0).slice(0, 10), postsPublished: 1, reach: 2740, impressions: 3920, likes: 148, comments: 17, engagement: 403 },
      ],
      unavailableNotes: [
        'Metrics marked Unavailable are not provided by the connected platform API endpoint and are never assumed to be zero.',
      ],
    };
    return { success: true, message: 'Success', data: report as any };
  }

  // Admin
  if (cleanPath === '/admin/jobs') {
    return {
      success: true,
      message: 'Success',
      data: [
        {
          id: 'job_1',
          client: clientsStore[0],
          post: postsStore[1],
          postDestination: postsStore[1].destinations[0],
          scheduledFor: postsStore[1].scheduledAt,
          attempts: 0,
          maxAttempts: 5,
          status: 'ENQUEUED',
          lastError: null,
        },
        {
          id: 'job_2',
          client: clientsStore[1],
          post: postsStore[3],
          postDestination: postsStore[3].destinations[1],
          scheduledFor: postsStore[3].scheduledAt,
          attempts: 1,
          maxAttempts: 5,
          status: 'FAILED',
          lastError: 'Meta Error 190: Page Access Token expired',
        },
      ] as any,
      meta: {
        queues: [
          { name: 'post-publishing', counts: { waiting: 0, delayed: 4, active: 0, failed: 1 } },
          { name: 'notifications', counts: { waiting: 1, delayed: 0, active: 0, failed: 0 } },
          { name: 'analytics-sync', counts: { waiting: 0, delayed: 0, active: 0, failed: 0 } },
        ],
      },
    };
  }
  if (cleanPath === '/admin/users') {
    return {
      success: true,
      message: 'Success',
      data: Object.values(DEMO_USERS_MAP).map((u) => ({ ...u, isActive: true, role: { name: u.role } })) as any,
    };
  }
  if (cleanPath === '/admin/audit-logs') {
    return {
      success: true,
      message: 'Success',
      data: [
        { id: 'aud_1', createdAt: isoOffset(0), user: DEMO_USERS_MAP['admin@agency.local'], action: 'auth.login', resourceType: 'user', client: null },
        { id: 'aud_2', createdAt: isoOffset(-1), user: DEMO_USERS_MAP['arjun@agency.local'], action: 'post.scheduled', resourceType: 'post', client: clientsStore[0] },
      ] as any,
    };
  }
  if (cleanPath === '/admin/settings') {
    return {
      success: true,
      message: 'Success',
      data: [
        { id: 's1', key: 'publishing.default_max_retries', value: 5, description: 'Default max retries for failed publish jobs' },
        { id: 's2', key: 'security.token_expiry_warning_days', value: 7, description: 'Alert admins N days before OAuth token expiry' },
      ] as any,
    };
  }

  return { success: true, message: 'Demo mode OK', data: [] as any };
}
