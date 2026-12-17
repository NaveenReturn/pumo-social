import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {
  ApprovalDecision,
  ApprovalStage,
  ApprovalStatus,
  ClientAccessLevel,
  ConnectionStatus,
  DestinationStatus,
  JobStatus,
  MediaType,
  NotificationType,
  PlatformType,
  PostStatus,
  PrismaClient,
  PublishingLogStatus,
  RoleCode,
  SocialAccountType,
} from '@prisma/client';
import { encryptSecret } from '../src/utils/crypto';

const prisma = new PrismaClient();

async function seedDemo() {
  console.log('Seeding rich agency demo dummy data...');

  const agency = await prisma.agency.findFirst({ where: { isActive: true } });
  if (!agency) {
    throw new Error('Base seed not found. Run "npm run prisma:seed" first.');
  }

  const roles = await prisma.role.findMany();
  const roleByCode = new Map(roles.map((r) => [r.code, r.id]));

  const platforms = await prisma.socialPlatform.findMany();
  const platformByCode = new Map(platforms.map((p) => [p.code, p.id]));

  const adminUser = await prisma.user.findFirst({
    where: { role: { code: RoleCode.SUPER_ADMIN } },
  });
  if (!adminUser) throw new Error('Super Admin user not found.');

  const demoPassHash = await bcrypt.hash('Demo1234!', 10);

  // 1. Additional Demo Team Users
  const manager = await prisma.user.upsert({
    where: { email: 'arjun@agency.local' },
    update: {},
    create: {
      agencyId: agency.id,
      roleId: roleByCode.get(RoleCode.SOCIAL_MEDIA_MANAGER)!,
      email: 'arjun@agency.local',
      passwordHash: demoPassHash,
      firstName: 'Arjun',
      lastName: 'Mehta',
      timezone: 'Asia/Kolkata',
    },
  });

  const creator = await prisma.user.upsert({
    where: { email: 'divya@agency.local' },
    update: {},
    create: {
      agencyId: agency.id,
      roleId: roleByCode.get(RoleCode.CONTENT_CREATOR)!,
      email: 'divya@agency.local',
      passwordHash: demoPassHash,
      firstName: 'Divya',
      lastName: 'Nair',
      timezone: 'Asia/Kolkata',
    },
  });

  const clientApprover = await prisma.user.upsert({
    where: { email: 'client@freshbrew.demo' },
    update: {},
    create: {
      agencyId: agency.id,
      roleId: roleByCode.get(RoleCode.CLIENT)!,
      email: 'client@freshbrew.demo',
      passwordHash: demoPassHash,
      firstName: 'Karthik',
      lastName: 'Rajan',
      timezone: 'Asia/Kolkata',
    },
  });

  // 2. Demo Clients
  const clientDefs = [
    {
      clientCode: 'CL-1001',
      slug: 'freshbrew-coffee-cl-1001',
      name: 'FreshBrew Coffee Roasters',
      industry: 'Food & Beverage',
      website: 'https://freshbrew.example.com',
      contactName: 'Karthik Rajan',
      contactEmail: 'client@freshbrew.demo',
      timezone: 'Asia/Kolkata',
      requiresClientApproval: true,
      notes: 'Specialty coffee brand. Client prefers approving Instagram reels and seasonal launches.',
    },
    {
      clientCode: 'CL-1002',
      slug: 'novafit-athletics-cl-1002',
      name: 'NovaFit Athletics',
      industry: 'Fitness & Apparel',
      website: 'https://novafit.example.com',
      contactName: 'Sneha Kapoor',
      contactEmail: 'sneha@novafit.demo',
      timezone: 'America/New_York',
      requiresClientApproval: false,
      notes: 'D2C sportswear brand running high-frequency campaigns across IG, FB, and LinkedIn.',
    },
    {
      clientCode: 'CL-1003',
      slug: 'cloudscale-saas-cl-1003',
      name: 'CloudScale Analytics',
      industry: 'B2B SaaS',
      website: 'https://cloudscale.example.com',
      contactName: 'Vikram Dev',
      contactEmail: 'vikram@cloudscale.demo',
      timezone: 'UTC',
      requiresClientApproval: true,
      notes: 'B2B enterprise product focusing primarily on LinkedIn thought leadership and Facebook ads.',
    },
  ];

  const clients = [];
  for (const def of clientDefs) {
    const c = await prisma.client.upsert({
      where: { clientCode: def.clientCode },
      update: { name: def.name, industry: def.industry, requiresClientApproval: def.requiresClientApproval },
      create: { agencyId: agency.id, ...def },
    });
    clients.push(c);

    // Assign team members
    await prisma.clientUser.upsert({
      where: { clientId_userId: { clientId: c.id, userId: manager.id } },
      update: {},
      create: { clientId: c.id, userId: manager.id, accessLevel: ClientAccessLevel.MANAGER, assignedById: adminUser.id },
    });
    await prisma.clientUser.upsert({
      where: { clientId_userId: { clientId: c.id, userId: creator.id } },
      update: {},
      create: { clientId: c.id, userId: creator.id, accessLevel: ClientAccessLevel.CREATOR, assignedById: adminUser.id },
    });
  }

  // Assign Client Approver strictly to FreshBrew only (demonstrates client isolation)
  await prisma.clientUser.upsert({
    where: { clientId_userId: { clientId: clients[0].id, userId: clientApprover.id } },
    update: {},
    create: {
      clientId: clients[0].id,
      userId: clientApprover.id,
      accessLevel: ClientAccessLevel.CLIENT_APPROVER,
      assignedById: adminUser.id,
    },
  });

  const [freshBrew, novaFit, cloudScale] = clients;

  // 3. Connected Demo Social Accounts (encrypted placeholder tokens)
  const demoToken = encryptSecret('DEMO_PLACEHOLDER_TOKEN_NOT_FOR_LIVE_PUBLISH');
  const in45Days = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000);
  const in4Days = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000);
  const expiredDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);

  const accountDefs = [
    {
      clientId: freshBrew.id,
      platformType: PlatformType.FACEBOOK,
      accountType: SocialAccountType.FACEBOOK_PAGE,
      externalAccountId: 'fb_page_1001',
      accountName: 'FreshBrew Coffee Official',
      username: 'freshbrewcoffee',
      profileUrl: 'https://www.facebook.com/freshbrewcoffee',
      connectionStatus: ConnectionStatus.CONNECTED,
      tokenExpiresAt: null,
    },
    {
      clientId: freshBrew.id,
      platformType: PlatformType.INSTAGRAM,
      accountType: SocialAccountType.INSTAGRAM_BUSINESS,
      externalAccountId: 'ig_biz_1001',
      accountName: 'FreshBrew Coffee',
      username: 'freshbrew.roasters',
      profileUrl: 'https://www.instagram.com/freshbrew.roasters/',
      connectionStatus: ConnectionStatus.CONNECTED,
      tokenExpiresAt: in45Days,
    },
    {
      clientId: freshBrew.id,
      platformType: PlatformType.LINKEDIN,
      accountType: SocialAccountType.LINKEDIN_ORGANIZATION,
      externalAccountId: 'li_org_1001',
      accountName: 'FreshBrew Coffee Roasters Pvt Ltd',
      username: 'freshbrew-roasters',
      profileUrl: 'https://www.linkedin.com/company/freshbrew-roasters',
      connectionStatus: ConnectionStatus.CONNECTED,
      tokenExpiresAt: in4Days,
    },
    {
      clientId: novaFit.id,
      platformType: PlatformType.INSTAGRAM,
      accountType: SocialAccountType.INSTAGRAM_BUSINESS,
      externalAccountId: 'ig_biz_1002',
      accountName: 'NovaFit Athletics',
      username: 'novafit.athletics',
      profileUrl: 'https://www.instagram.com/novafit.athletics/',
      connectionStatus: ConnectionStatus.CONNECTED,
      tokenExpiresAt: in45Days,
    },
    {
      clientId: novaFit.id,
      platformType: PlatformType.FACEBOOK,
      accountType: SocialAccountType.FACEBOOK_PAGE,
      externalAccountId: 'fb_page_1002',
      accountName: 'NovaFit Global',
      username: 'novafitglobal',
      profileUrl: 'https://www.facebook.com/novafitglobal',
      connectionStatus: ConnectionStatus.EXPIRED,
      tokenExpiresAt: expiredDate,
      lastError: 'Demo: Access token expired — reconnect via Meta OAuth',
    },
    {
      clientId: cloudScale.id,
      platformType: PlatformType.LINKEDIN,
      accountType: SocialAccountType.LINKEDIN_ORGANIZATION,
      externalAccountId: 'li_org_1003',
      accountName: 'CloudScale Analytics Inc.',
      username: 'cloudscale-analytics',
      profileUrl: 'https://www.linkedin.com/company/cloudscale-analytics',
      connectionStatus: ConnectionStatus.CONNECTED,
      tokenExpiresAt: in45Days,
    },
    {
      clientId: cloudScale.id,
      platformType: PlatformType.FACEBOOK,
      accountType: SocialAccountType.FACEBOOK_PAGE,
      externalAccountId: 'fb_page_1003',
      accountName: 'CloudScale Platform',
      username: 'cloudscaleplatform',
      profileUrl: 'https://www.facebook.com/cloudscaleplatform',
      connectionStatus: ConnectionStatus.CONNECTED,
      tokenExpiresAt: null,
    },
  ];

  const accounts = [];
  for (const acc of accountDefs) {
    const record = await prisma.socialAccount.upsert({
      where: {
        clientId_platformType_externalAccountId: {
          clientId: acc.clientId,
          platformType: acc.platformType,
          externalAccountId: acc.externalAccountId,
        },
      },
      update: {
        connectionStatus: acc.connectionStatus,
        tokenExpiresAt: acc.tokenExpiresAt,
        lastError: acc.lastError ?? null,
      },
      create: {
        clientId: acc.clientId,
        platformId: platformByCode.get(acc.platformType)!,
        platformType: acc.platformType,
        accountType: acc.accountType,
        externalAccountId: acc.externalAccountId,
        accountName: acc.accountName,
        username: acc.username,
        profileUrl: acc.profileUrl,
        encryptedAccessToken: demoToken,
        tokenExpiresAt: acc.tokenExpiresAt,
        connectionStatus: acc.connectionStatus,
        lastError: acc.lastError ?? null,
        connectedById: adminUser.id,
        lastSyncedAt: new Date(),
      },
    });
    accounts.push(record);
  }

  const [fbFresh, igFresh, liFresh, igNova, fbNova, liCloud, fbCloud] = accounts;

  // 4. Demo Media Folders & Media Assets
  const fbFolder = await prisma.mediaFolder.upsert({
    where: { clientId_parentId_name: { clientId: freshBrew.id, parentId: '', name: 'Winter Launch' } },
    update: {},
    create: {
      clientId: freshBrew.id,
      name: 'Winter Launch',
      createdById: creator.id,
    },
  }).catch(async () => {
    const existing = await prisma.mediaFolder.findFirst({ where: { clientId: freshBrew.id, name: 'Winter Launch' } });
    return existing ?? prisma.mediaFolder.create({ data: { clientId: freshBrew.id, name: 'Winter Launch', createdById: creator.id } });
  });

  const mediaDefs = [
    {
      clientId: freshBrew.id,
      folderId: fbFolder.id,
      storageKey: 'demo/freshbrew-espresso-hero.jpg',
      originalName: 'espresso-pour-hero.jpg',
      displayName: 'Winter Espresso Hero Banner',
      url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1080&q=80',
      mimeType: 'image/jpeg',
      mediaType: MediaType.IMAGE,
      fileSizeBytes: 842100,
      tags: ['coffee', 'winter', 'campaign'],
    },
    {
      clientId: freshBrew.id,
      folderId: fbFolder.id,
      storageKey: 'demo/freshbrew-latte-art.jpg',
      originalName: 'latte-art-closeup.jpg',
      displayName: 'Artisan Latte Art Close-Up',
      url: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=1080&q=80',
      mimeType: 'image/jpeg',
      mediaType: MediaType.IMAGE,
      fileSizeBytes: 615400,
      tags: ['latte', 'instagram'],
    },
    {
      clientId: novaFit.id,
      folderId: null,
      storageKey: 'demo/novafit-runner-2026.jpg',
      originalName: 'runner-track.jpg',
      displayName: 'NovaFit Sprint Collection 2026',
      url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1080&q=80',
      mimeType: 'image/jpeg',
      mediaType: MediaType.IMAGE,
      fileSizeBytes: 912300,
      tags: ['fitness', 'launch'],
    },
    {
      clientId: cloudScale.id,
      folderId: null,
      storageKey: 'demo/cloudscale-dashboard-release.png',
      originalName: 'release-v4-graphic.png',
      displayName: 'CloudScale v4.2 Release Card',
      url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1080&q=80',
      mimeType: 'image/png',
      mediaType: MediaType.IMAGE,
      fileSizeBytes: 510200,
      tags: ['saas', 'release', 'linkedin'],
    },
  ];

  const assets = [];
  for (const m of mediaDefs) {
    const a = await prisma.mediaAsset.upsert({
      where: { storageKey: m.storageKey },
      update: {},
      create: {
        ...m,
        uploadedById: creator.id,
        storageProvider: 's3',
      },
    });
    assets.push(a);
  }

  // Clear previous demo posts to avoid duplication if seed-demo is re-run
  const existingDemoPosts = await prisma.post.count({ where: { title: { startsWith: '[Demo]' } } });
  if (existingDemoPosts === 0) {
    const now = Date.now();
    const hours = (h: number) => new Date(now + h * 3600 * 1000);
    const days = (d: number) => new Date(now + d * 24 * 3600 * 1000);

    // Post 1: PUBLISHED across Facebook + Instagram
    const p1 = await prisma.post.create({
      data: {
        clientId: freshBrew.id,
        createdById: creator.id,
        title: '[Demo] Winter Single-Origin Roast Launch',
        baseCaption:
          'Introducing our Winter Single-Origin Chikmagalur Roast — rich dark chocolate notes with a crisp citrus finish. Available in cafes & online today!',
        hashtags: ['#FreshBrew', '#SpecialtyCoffee', '#WinterRoast', '#CoffeeLovers'],
        status: PostStatus.PUBLISHED,
        approvalStatus: ApprovalStatus.APPROVED,
        requiresApproval: true,
        scheduledAt: days(-3),
        publishedAt: days(-3),
        timezone: 'Asia/Kolkata',
        media: { create: [{ mediaAssetId: assets[0].id, sortOrder: 0, altText: 'Winter Espresso Hero' }] },
        destinations: {
          create: [
            {
              socialAccountId: fbFresh.id,
              platformType: PlatformType.FACEBOOK,
              status: DestinationStatus.PUBLISHED,
              scheduledAt: days(-3),
              publishedAt: days(-3),
              externalPostId: 'fb_demo_post_9001',
              externalPostUrl: 'https://www.facebook.com/freshbrewcoffee/posts/9001',
              idempotencyKey: 'demo_dest_p1_fb',
            },
            {
              socialAccountId: igFresh.id,
              platformType: PlatformType.INSTAGRAM,
              status: DestinationStatus.PUBLISHED,
              scheduledAt: days(-3),
              publishedAt: days(-3),
              externalPostId: 'ig_demo_post_9002',
              externalPostUrl: 'https://www.instagram.com/p/demo9002/',
              idempotencyKey: 'demo_dest_p1_ig',
            },
          ],
        },
        approvals: {
          create: [
            {
              clientId: freshBrew.id,
              requestedById: creator.id,
              reviewerId: clientApprover.id,
              stage: ApprovalStage.CLIENT,
              decision: ApprovalDecision.APPROVED,
              comments: 'Looks crisp and on-brand! Approved for launch.',
              decidedAt: days(-4),
            },
          ],
        },
      },
      include: { destinations: true },
    });

    for (const dest of p1.destinations) {
      await prisma.publishingLog.create({
        data: {
          postId: p1.id,
          postDestinationId: dest.id,
          socialAccountId: dest.socialAccountId,
          attemptNumber: 1,
          status: PublishingLogStatus.SUCCEEDED,
          httpStatus: 200,
          message: `Published successfully to ${dest.platformType} (${dest.externalPostId})`,
          durationMs: 1420,
        },
      });
    }

    // Post 2: SCHEDULED (Tomorrow) across Instagram + LinkedIn
    const p2 = await prisma.post.create({
      data: {
        clientId: freshBrew.id,
        createdById: manager.id,
        title: '[Demo] Weekend Barista Masterclass Invite',
        baseCaption:
          'Join our Head Roaster this Saturday at 11 AM for a live pour-over & latte art masterclass. Limited 20 seats — RSVP via the link in bio!',
        hashtags: ['#BaristaLife', '#LatteArt', '#WeekendWorkshop'],
        status: PostStatus.SCHEDULED,
        approvalStatus: ApprovalStatus.APPROVED,
        requiresApproval: true,
        scheduledAt: hours(18),
        timezone: 'Asia/Kolkata',
        media: { create: [{ mediaAssetId: assets[1].id, sortOrder: 0, altText: 'Latte Art' }] },
        destinations: {
          create: [
            {
              socialAccountId: igFresh.id,
              platformType: PlatformType.INSTAGRAM,
              status: DestinationStatus.SCHEDULED,
              scheduledAt: hours(18),
              idempotencyKey: 'demo_dest_p2_ig',
            },
            {
              socialAccountId: liFresh.id,
              platformType: PlatformType.LINKEDIN,
              customCaption:
                'Community building is at the heart of FreshBrew Coffee Roasters. This Saturday we are hosting an open Barista Craft Workshop for hospitality partners and coffee enthusiasts.',
              status: DestinationStatus.SCHEDULED,
              scheduledAt: hours(18),
              idempotencyKey: 'demo_dest_p2_li',
            },
          ],
        },
      },
      include: { destinations: true },
    });

    for (const dest of p2.destinations) {
      await prisma.scheduledJob.create({
        data: {
          postId: p2.id,
          postDestinationId: dest.id,
          clientId: freshBrew.id,
          queueName: 'post-publishing',
          bullmqJobId: `demo-job-${dest.id}`,
          idempotencyKey: `job-${dest.id}`,
          scheduledFor: hours(18),
          status: JobStatus.ENQUEUED,
        },
      });
    }

    // Post 3: PENDING_APPROVAL (Waiting on client approval)
    await prisma.post.create({
      data: {
        clientId: freshBrew.id,
        createdById: creator.id,
        title: '[Demo] Festive Gift Hamper Pre-Orders',
        baseCaption:
          'Curated festive coffee gift hampers are now open for corporate & family pre-orders. Custom roast cards included with every box!',
        hashtags: ['#CorporateGifting', '#FreshBrewHampers', '#CoffeeGift'],
        status: PostStatus.PENDING_APPROVAL,
        approvalStatus: ApprovalStatus.PENDING,
        requiresApproval: true,
        scheduledAt: days(3),
        timezone: 'Asia/Kolkata',
        media: { create: [{ mediaAssetId: assets[0].id, sortOrder: 0 }] },
        destinations: {
          create: [
            {
              socialAccountId: fbFresh.id,
              platformType: PlatformType.FACEBOOK,
              status: DestinationStatus.PENDING_APPROVAL,
              scheduledAt: days(3),
              idempotencyKey: 'demo_dest_p3_fb',
            },
            {
              socialAccountId: igFresh.id,
              platformType: PlatformType.INSTAGRAM,
              status: DestinationStatus.PENDING_APPROVAL,
              scheduledAt: days(3),
              idempotencyKey: 'demo_dest_p3_ig',
            },
          ],
        },
        approvals: {
          create: [
            {
              clientId: freshBrew.id,
              requestedById: creator.id,
              stage: ApprovalStage.CLIENT,
              decision: ApprovalDecision.PENDING,
            },
          ],
        },
      },
    });

    // Post 4: PARTIALLY_PUBLISHED / FAILED destination (demonstrates expired token handling)
    const p4 = await prisma.post.create({
      data: {
        clientId: novaFit.id,
        createdById: manager.id,
        title: '[Demo] NovaFit Sprint 2026 Drop',
        baseCaption:
          'Engineered for sub-4 minute kilometers. The NovaFit AeroSprint 2026 line drops worldwide today. Lightweight, breathable, unstoppable.',
        hashtags: ['#NovaFit', '#AeroSprint', '#RunningGear'],
        status: PostStatus.PARTIALLY_PUBLISHED,
        approvalStatus: ApprovalStatus.NOT_REQUIRED,
        requiresApproval: false,
        scheduledAt: days(-1),
        publishedAt: days(-1),
        timezone: 'America/New_York',
        media: { create: [{ mediaAssetId: assets[2].id, sortOrder: 0 }] },
        destinations: {
          create: [
            {
              socialAccountId: igNova.id,
              platformType: PlatformType.INSTAGRAM,
              status: DestinationStatus.PUBLISHED,
              scheduledAt: days(-1),
              publishedAt: days(-1),
              externalPostId: 'ig_demo_post_9010',
              externalPostUrl: 'https://www.instagram.com/p/demo9010/',
              idempotencyKey: 'demo_dest_p4_ig',
            },
            {
              socialAccountId: fbNova.id,
              platformType: PlatformType.FACEBOOK,
              status: DestinationStatus.FAILED,
              scheduledAt: days(-1),
              lastError: 'Error validating access token: Session has expired (Meta code 190). Please reconnect Facebook Page.',
              lastErrorCode: '190',
              retryCount: 1,
              idempotencyKey: 'demo_dest_p4_fb',
            },
          ],
        },
      },
      include: { destinations: true },
    });

    const failedDest = p4.destinations.find((d) => d.status === DestinationStatus.FAILED)!;
    const failedJob = await prisma.scheduledJob.create({
      data: {
        postId: p4.id,
        postDestinationId: failedDest.id,
        clientId: novaFit.id,
        queueName: 'post-publishing',
        bullmqJobId: `demo-failed-${failedDest.id}`,
        idempotencyKey: `job-failed-${failedDest.id}`,
        scheduledFor: days(-1),
        status: JobStatus.FAILED,
        attempts: 1,
        lastError: failedDest.lastError,
      },
    });
    await prisma.publishingLog.create({
      data: {
        postId: p4.id,
        postDestinationId: failedDest.id,
        socialAccountId: fbNova.id,
        scheduledJobId: failedJob.id,
        attemptNumber: 1,
        status: PublishingLogStatus.TOKEN_EXPIRED,
        httpStatus: 401,
        platformErrorCode: '190',
        message: failedDest.lastError!,
        durationMs: 380,
      },
    });

    // Post 5: SCHEDULED LinkedIn + Facebook for CloudScale
    const p5 = await prisma.post.create({
      data: {
        clientId: cloudScale.id,
        createdById: manager.id,
        title: '[Demo] CloudScale v4.2 Real-Time Pipeline Benchmark',
        baseCaption:
          'How our engineering team cut p99 query latency by 62% in CloudScale v4.2 — read the full architecture deep-dive and benchmark report.',
        hashtags: ['#CloudScale', '#DataEngineering', '#B2BSaaS'],
        linkUrl: 'https://cloudscale.example.com/blog/v4-2-benchmarks',
        status: PostStatus.SCHEDULED,
        approvalStatus: ApprovalStatus.APPROVED,
        requiresApproval: true,
        scheduledAt: days(2),
        timezone: 'UTC',
        media: { create: [{ mediaAssetId: assets[3].id, sortOrder: 0 }] },
        destinations: {
          create: [
            {
              socialAccountId: liCloud.id,
              platformType: PlatformType.LINKEDIN,
              status: DestinationStatus.SCHEDULED,
              scheduledAt: days(2),
              idempotencyKey: 'demo_dest_p5_li',
            },
            {
              socialAccountId: fbCloud.id,
              platformType: PlatformType.FACEBOOK,
              status: DestinationStatus.SCHEDULED,
              scheduledAt: days(2),
              idempotencyKey: 'demo_dest_p5_fb',
            },
          ],
        },
      },
      include: { destinations: true },
    });

    for (const dest of p5.destinations) {
      await prisma.scheduledJob.create({
        data: {
          postId: p5.id,
          postDestinationId: dest.id,
          clientId: cloudScale.id,
          queueName: 'post-publishing',
          bullmqJobId: `demo-job-${dest.id}`,
          idempotencyKey: `job-${dest.id}`,
          scheduledFor: days(2),
          status: JobStatus.ENQUEUED,
        },
      });
    }

    // Post 6: DRAFT
    await prisma.post.create({
      data: {
        clientId: novaFit.id,
        createdById: creator.id,
        title: '[Demo] Q1 Athlete Spotlight Draft',
        baseCaption:
          'Meet the marathoners pushing boundaries every morning at 5 AM. Stay tuned for our upcoming Q1 Athlete Spotlight series.',
        hashtags: ['#AthleteSpotlight', '#NovaFitCommunity'],
        status: PostStatus.DRAFT,
        approvalStatus: ApprovalStatus.NOT_REQUIRED,
        requiresApproval: false,
        timezone: 'America/New_York',
        destinations: {
          create: [
            {
              socialAccountId: igNova.id,
              platformType: PlatformType.INSTAGRAM,
              status: DestinationStatus.DRAFT,
              idempotencyKey: 'demo_dest_p6_ig',
            },
          ],
        },
      },
    });
  }

  // 5. Analytics Snapshots (last 7 days across clients & platforms)
  const existingAnalytics = await prisma.analytics.count();
  if (existingAnalytics === 0) {
    const analyticsSamples = [
      {
        clientId: freshBrew.id,
        socialAccountId: fbFresh.id,
        platformType: PlatformType.FACEBOOK,
        daysAgo: 5,
        postsPublished: 2,
        reach: 4250,
        impressions: 6180,
        likes: null,
        comments: null,
        shares: null,
        saves: null,
        clicks: null,
        engagement: 412,
        engagementRate: 6.67,
        followersCount: 12450,
        unavailableMetrics: ['likes', 'comments', 'shares', 'saves', 'clicks'],
      },
      {
        clientId: freshBrew.id,
        socialAccountId: igFresh.id,
        platformType: PlatformType.INSTAGRAM,
        daysAgo: 3,
        postsPublished: 3,
        reach: 8920,
        impressions: 12440,
        likes: 1120,
        comments: 94,
        shares: null,
        saves: 245,
        clicks: null,
        engagement: 1459,
        engagementRate: 11.73,
        followersCount: 28900,
        unavailableMetrics: ['shares', 'clicks'],
      },
      {
        clientId: freshBrew.id,
        socialAccountId: liFresh.id,
        platformType: PlatformType.LINKEDIN,
        daysAgo: 1,
        postsPublished: 1,
        reach: 1940,
        impressions: 3120,
        likes: 148,
        comments: 21,
        shares: 19,
        saves: null,
        clicks: 215,
        engagement: 403,
        engagementRate: 12.92,
        followersCount: 4180,
        unavailableMetrics: ['saves'],
      },
      {
        clientId: novaFit.id,
        socialAccountId: igNova.id,
        platformType: PlatformType.INSTAGRAM,
        daysAgo: 2,
        postsPublished: 4,
        reach: 19500,
        impressions: 27400,
        likes: 2840,
        comments: 185,
        shares: null,
        saves: 510,
        clicks: null,
        engagement: 3535,
        engagementRate: 12.9,
        followersCount: 64200,
        unavailableMetrics: ['shares', 'clicks'],
      },
      {
        clientId: cloudScale.id,
        socialAccountId: liCloud.id,
        platformType: PlatformType.LINKEDIN,
        daysAgo: 1,
        postsPublished: 3,
        reach: 6780,
        impressions: 11250,
        likes: 420,
        comments: 68,
        shares: 95,
        saves: null,
        clicks: 890,
        engagement: 1473,
        engagementRate: 13.09,
        followersCount: 18300,
        unavailableMetrics: ['saves'],
      },
    ];

    for (const sample of analyticsSamples) {
      const metricDate = new Date(Date.now() - sample.daysAgo * 24 * 3600 * 1000);
      await prisma.analytics.create({
        data: {
          clientId: sample.clientId,
          socialAccountId: sample.socialAccountId,
          platformType: sample.platformType,
          metricDate: new Date(metricDate.toISOString().slice(0, 10)),
          postsPublished: sample.postsPublished,
          reach: sample.reach,
          impressions: sample.impressions,
          likes: sample.likes,
          comments: sample.comments,
          shares: sample.shares,
          saves: sample.saves,
          clicks: sample.clicks,
          engagement: sample.engagement,
          engagementRate: sample.engagementRate,
          followersCount: sample.followersCount,
          unavailableMetrics: sample.unavailableMetrics,
          rawMetrics: { source: 'demo_seed' },
        },
      });
    }
  }

  // 6. Demo Notifications
  const existingNotifs = await prisma.notification.count({ where: { userId: adminUser.id } });
  if (existingNotifs === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: adminUser.id,
          clientId: freshBrew.id,
          type: NotificationType.APPROVAL_REQUESTED,
          title: 'Post awaiting client approval',
          message: 'Divya Nair submitted "[Demo] Festive Gift Hamper Pre-Orders" for approval.',
          entityType: 'post',
        },
        {
          userId: adminUser.id,
          clientId: novaFit.id,
          type: NotificationType.TOKEN_EXPIRED,
          title: 'Facebook Page token expired (NovaFit Global)',
          message: 'NovaFit Sprint 2026 Drop failed on Facebook because the Page token expired. Reconnect via Meta OAuth.',
          entityType: 'social_account',
          entityId: fbNova.id,
        },
        {
          userId: adminUser.id,
          clientId: freshBrew.id,
          type: NotificationType.PUBLISH_SUCCESS,
          title: 'Post published to Facebook & Instagram',
          message: '"[Demo] Winter Single-Origin Roast Launch" was successfully published to 2 accounts.',
          entityType: 'post',
        },
      ],
    });
  }

  console.log('Demo dummy data seeded successfully!');
  console.log('Demo Logins:');
  console.log('  Super Admin : admin@agency.local / ChangeMe123!');
  console.log('  Manager     : arjun@agency.local / Demo1234!');
  console.log('  Creator     : divya@agency.local / Demo1234!');
  console.log('  Client User : client@freshbrew.demo / Demo1234!');
}

seedDemo()
  .catch((err) => {
    console.error('Demo seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
