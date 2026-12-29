import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, PlatformType, RoleCode } from '@prisma/client';

<<<<<<< HEAD
const databaseUrl =
  process.env.DATABASE_URL?.trim() ||
  `mysql://${encodeURIComponent(process.env.DB_USER || 'root')}:${encodeURIComponent(process.env.DB_PASSWORD || '')}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '3306'}/${process.env.DB_NAME || 'social_automation'}`;

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});
=======
const prisma = new PrismaClient();
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

const PERMISSIONS: Array<{ code: string; name: string; module: string; description: string }> = [
  // Clients
  { code: 'clients:read', name: 'View Clients', module: 'clients', description: 'View assigned client profiles' },
  { code: 'clients:write', name: 'Manage Clients', module: 'clients', description: 'Create, edit, and deactivate clients' },
  { code: 'clients:assign', name: 'Assign Client Team', module: 'clients', description: 'Assign team members to clients' },

  // Social Accounts
  { code: 'social_accounts:read', name: 'View Social Accounts', module: 'social_accounts', description: 'View connected social accounts' },
  { code: 'social_accounts:manage', name: 'Manage Social Accounts', module: 'social_accounts', description: 'Connect, refresh, and disconnect social accounts' },

  // Media Library
  { code: 'media:read', name: 'View Media Library', module: 'media', description: 'Browse and preview media assets' },
  { code: 'media:write', name: 'Upload & Organize Media', module: 'media', description: 'Upload, rename, and organize media assets' },
  { code: 'media:delete', name: 'Delete Media', module: 'media', description: 'Delete media files and folders' },

  // Posts & Calendar
  { code: 'posts:read', name: 'View Posts', module: 'posts', description: 'View posts and content calendar' },
  { code: 'posts:create', name: 'Create Posts', module: 'posts', description: 'Create and edit draft posts' },
  { code: 'posts:schedule', name: 'Schedule Posts', module: 'posts', description: 'Schedule and reschedule approved posts' },
  { code: 'posts:publish', name: 'Publish Posts Immediately', module: 'posts', description: 'Trigger immediate publishing to social platforms' },
  { code: 'posts:delete', name: 'Delete Posts', module: 'posts', description: 'Delete or cancel posts' },

  // Approvals
  { code: 'approvals:request', name: 'Request Approval', module: 'approvals', description: 'Submit posts for approval' },
  { code: 'approvals:review', name: 'Review Approvals', module: 'approvals', description: 'Approve or reject submitted posts' },

  // Analytics & Dashboard
  { code: 'analytics:read', name: 'View Analytics', module: 'analytics', description: 'View client analytics and export reports' },
  { code: 'analytics:sync', name: 'Sync Analytics', module: 'analytics', description: 'Trigger analytics synchronization jobs' },
  { code: 'dashboard:read', name: 'View Dashboard', module: 'dashboard', description: 'View agency and client dashboards' },

  // AI Assistant
  { code: 'ai:use', name: 'Use AI Assistant', module: 'ai', description: 'Generate captions, hashtags, and content ideas' },

  // Admin & Users
  { code: 'users:read', name: 'View Users', module: 'admin', description: 'List agency and client users' },
  { code: 'users:manage', name: 'Manage Users', module: 'admin', description: 'Create, update, deactivate users and roles' },
  { code: 'jobs:monitor', name: 'Monitor Background Jobs', module: 'admin', description: 'Inspect publishing queues and retry failed jobs' },
  { code: 'audit:read', name: 'View Audit Logs', module: 'admin', description: 'Read security and operational audit logs' },
  { code: 'settings:manage', name: 'Manage App Settings', module: 'admin', description: 'Update platform and application settings' },
];

const ROLE_PERMISSION_MAP: Record<RoleCode, string[]> = {
  [RoleCode.SUPER_ADMIN]: PERMISSIONS.map((p) => p.code),
  [RoleCode.AGENCY_ADMIN]: PERMISSIONS.map((p) => p.code),
  [RoleCode.SOCIAL_MEDIA_MANAGER]: [
    'clients:read',
    'clients:assign',
    'social_accounts:read',
    'social_accounts:manage',
    'media:read',
    'media:write',
    'media:delete',
    'posts:read',
    'posts:create',
    'posts:schedule',
    'posts:publish',
    'posts:delete',
    'approvals:request',
    'approvals:review',
    'analytics:read',
    'analytics:sync',
    'dashboard:read',
    'ai:use',
    'jobs:monitor',
  ],
  [RoleCode.CONTENT_CREATOR]: [
    'clients:read',
    'social_accounts:read',
    'media:read',
    'media:write',
    'posts:read',
    'posts:create',
    'approvals:request',
    'analytics:read',
    'dashboard:read',
    'ai:use',
  ],
  [RoleCode.CLIENT]: [
    'clients:read',
    'social_accounts:read',
    'media:read',
    'posts:read',
    'approvals:review',
    'analytics:read',
    'dashboard:read',
  ],
};

async function main() {
  console.log('Seeding Agency Social Media Automation database...');

  // 1. Default Agency (SaaS-ready root tenant)
  const agency = await prisma.agency.upsert({
    where: { slug: 'default-agency' },
    update: {},
    create: {
      name: 'Default Marketing Agency',
      slug: 'default-agency',
      planTier: 'INTERNAL',
      isActive: true,
    },
  });

  // 2. Permissions
  const permissionRecords = new Map<string, string>();
  for (const perm of PERMISSIONS) {
    const record = await prisma.permission.upsert({
      where: { code: perm.code },
      update: { name: perm.name, module: perm.module, description: perm.description },
      create: perm,
    });
    permissionRecords.set(perm.code, record.id);
  }

  // 3. Roles & RolePermissions
  const roleDefinitions: Array<{ code: RoleCode; name: string; description: string }> = [
    { code: RoleCode.SUPER_ADMIN, name: 'Super Admin', description: 'Full unrestricted platform access' },
    { code: RoleCode.AGENCY_ADMIN, name: 'Agency Admin', description: 'Full agency administration and client management' },
    { code: RoleCode.SOCIAL_MEDIA_MANAGER, name: 'Social Media Manager', description: 'Manage accounts, schedule/publish posts, review approvals' },
    { code: RoleCode.CONTENT_CREATOR, name: 'Content Creator', description: 'Draft posts, upload media, submit for approval' },
    { code: RoleCode.CLIENT, name: 'Client', description: 'Isolated client portal access for review, approval, and analytics' },
  ];

  const roleRecords = new Map<RoleCode, string>();
  for (const roleDef of roleDefinitions) {
    const role = await prisma.role.upsert({
      where: { code: roleDef.code },
      update: { name: roleDef.name, description: roleDef.description },
      create: { ...roleDef, isSystem: true },
    });
    roleRecords.set(roleDef.code, role.id);

    const permCodes = ROLE_PERMISSION_MAP[roleDef.code];
    for (const permCode of permCodes) {
      const permId = permissionRecords.get(permCode);
      if (permId) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: permId } },
          update: {},
          create: { roleId: role.id, permissionId: permId },
        });
      }
    }
  }

  // 4. Official Social Platforms Metadata
  const platforms = [
    {
      code: PlatformType.FACEBOOK,
      displayName: 'Facebook Pages',
      apiVersion: process.env.META_GRAPH_API_VERSION || 'v22.0',
      oauthEnabled: true,
      maxCaptionLength: 63206,
      maxHashtags: 30,
      supportedMediaTypes: {
        image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        video: ['video/mp4', 'video/quicktime'],
        maxImageSizeMB: 10,
        maxVideoSizeMB: 200,
        allowsTextOnly: true,
        allowsCarousel: true,
        accountTypes: ['FACEBOOK_PAGE'],
      },
      rateLimitNotes:
        'Meta Business Use Case (BUC) dynamic rate limiting via X-Business-Use-Case-Usage header. Requires Page Access Token and pages_manage_posts + pages_read_engagement permissions.',
    },
    {
      code: PlatformType.INSTAGRAM,
      displayName: 'Instagram Professional',
      apiVersion: process.env.META_GRAPH_API_VERSION || 'v22.0',
      oauthEnabled: true,
      maxCaptionLength: 2200,
      maxHashtags: 30,
      supportedMediaTypes: {
        image: ['image/jpeg', 'image/png'],
        video: ['video/mp4', 'video/quicktime'],
        maxImageSizeMB: 8,
        maxVideoSizeMB: 100,
        allowsTextOnly: false,
        allowsCarousel: true,
        maxCarouselItems: 10,
        accountTypes: ['INSTAGRAM_BUSINESS', 'INSTAGRAM_CREATOR'],
      },
      rateLimitNotes:
        'Instagram Content Publishing API enforces rolling 24h cap (check dynamically via /{ig-user-id}/content_publishing_limit) plus Meta BUC headers. Personal Instagram accounts are NOT supported.',
    },
    {
      code: PlatformType.LINKEDIN,
      displayName: 'LinkedIn Pages',
      apiVersion: process.env.LINKEDIN_API_VERSION || '202511',
      oauthEnabled: true,
      maxCaptionLength: 3000,
      maxHashtags: 30,
      supportedMediaTypes: {
        image: ['image/jpeg', 'image/png', 'image/gif'],
        video: ['video/mp4'],
        maxImageSizeMB: 10,
        maxVideoSizeMB: 200,
        allowsTextOnly: true,
        allowsCarousel: true,
        maxCarouselItems: 20,
        accountTypes: ['LINKEDIN_ORGANIZATION'],
      },
      rateLimitNotes:
        'Requires approved LinkedIn Community Management API with w_organization_social and r_organization_social scopes, Linkedin-Version header (YYYYMM), and Organization Admin/Content Admin role.',
    },
  ];

  for (const platform of platforms) {
    await prisma.socialPlatform.upsert({
      where: { code: platform.code },
      update: {
        displayName: platform.displayName,
        apiVersion: platform.apiVersion,
        maxCaptionLength: platform.maxCaptionLength,
        maxHashtags: platform.maxHashtags,
        supportedMediaTypes: platform.supportedMediaTypes,
        rateLimitNotes: platform.rateLimitNotes,
      },
      create: platform,
    });
  }

  // 5. Default Super Admin User
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@agency.local').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!';
  const superAdminRoleId = roleRecords.get(RoleCode.SUPER_ADMIN)!;
  const passwordHash = await bcrypt.hash(adminPassword, Number(process.env.BCRYPT_ROUNDS || 12));

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      agencyId: agency.id,
      roleId: superAdminRoleId,
      email: adminEmail,
      passwordHash,
      firstName: 'Agency',
      lastName: 'Admin',
      timezone: process.env.DEFAULT_TIMEZONE || 'UTC',
      isActive: true,
    },
  });

  // 6. Default App Settings
  const defaultSettings = [
    {
      key: 'publishing.default_max_retries',
      value: 5,
      category: 'publishing',
      description: 'Default maximum retry attempts for failed publishing jobs',
    },
    {
      key: 'publishing.upcoming_notification_minutes',
      value: 30,
      category: 'notifications',
      description: 'Notify team this many minutes before scheduled publish time',
    },
    {
      key: 'security.token_expiry_warning_days',
      value: 7,
      category: 'security',
      description: 'Send warning notification when OAuth token expires within N days',
    },
    {
      key: 'analytics.sync_interval_hours',
      value: 6,
      category: 'analytics',
      description: 'Hours between scheduled analytics sync runs',
    },
  ];

  for (const setting of defaultSettings) {
    await prisma.appSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log(`Seed complete. Default Super Admin: ${adminEmail}`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
