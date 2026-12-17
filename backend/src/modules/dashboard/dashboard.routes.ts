import { Request, Response, NextFunction, Router } from 'express';
import { ConnectionStatus, DestinationStatus, PlatformType, PostStatus, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { assertClientAccess, getAccessibleClientIds } from '../../middleware/clientScope.middleware';
import { sendSuccess } from '../../utils/response';

const router = Router();
router.use(authenticate);

router.get('/summary', requirePermissions('dashboard:read'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clientId = typeof req.query.clientId === 'string' && req.query.clientId ? req.query.clientId : undefined;
    if (clientId) {
      await assertClientAccess(req.user!, clientId);
    }

    const accessibleIds = await getAccessibleClientIds(req.user!);
    const clientFilter: Prisma.ClientWhereInput = {
      agencyId: req.user!.agencyId,
      ...(clientId ? { id: clientId } : accessibleIds !== null ? { id: { in: accessibleIds } } : {}),
    };
    const scopedClientIdCondition = clientId
      ? { clientId }
      : accessibleIds !== null
        ? { clientId: { in: accessibleIds } }
        : { client: { agencyId: req.user!.agencyId } };

    const [
      totalClients,
      totalConnectedAccounts,
      postStatusGroups,
      platformDestGroups,
      upcomingPosts,
      recentActivities,
    ] = await Promise.all([
      prisma.client.count({ where: { ...clientFilter, isActive: true } }),
      prisma.socialAccount.count({
        where: { ...scopedClientIdCondition, connectionStatus: ConnectionStatus.CONNECTED },
      }),
      prisma.post.groupBy({
        by: ['status'],
        where: scopedClientIdCondition,
        _count: { _all: true },
      }),
      prisma.postDestination.groupBy({
        by: ['platformType', 'status'],
        where: { post: scopedClientIdCondition },
        _count: { _all: true },
      }),
      prisma.post.findMany({
        where: {
          ...scopedClientIdCondition,
          status: PostStatus.SCHEDULED,
          scheduledAt: { gte: new Date() },
        },
        orderBy: { scheduledAt: 'asc' },
        take: 10,
        include: {
          client: { select: { id: true, clientCode: true, name: true } },
          destinations: {
            select: {
              id: true,
              platformType: true,
              status: true,
              socialAccount: { select: { accountName: true } },
            },
          },
        },
      }),
      prisma.publishingLog.findMany({
        where: { post: scopedClientIdCondition },
        orderBy: { createdAt: 'desc' },
        take: 15,
        include: {
          post: { select: { id: true, title: true } },
          socialAccount: { select: { platformType: true, accountName: true } },
        },
      }),
    ]);

    const statusCounts: Record<string, number> = {};
    for (const g of postStatusGroups) {
      statusCounts[g.status] = g._count._all;
    }

    const platformStats: Record<
      PlatformType,
      { scheduled: number; published: number; failed: number; draft: number; total: number }
    > = {
      FACEBOOK: { scheduled: 0, published: 0, failed: 0, draft: 0, total: 0 },
      INSTAGRAM: { scheduled: 0, published: 0, failed: 0, draft: 0, total: 0 },
      LINKEDIN: { scheduled: 0, published: 0, failed: 0, draft: 0, total: 0 },
    };

    for (const g of platformDestGroups) {
      const bucket = platformStats[g.platformType];
      if (!bucket) continue;
      const count = g._count._all;
      bucket.total += count;
      if (g.status === DestinationStatus.SCHEDULED) bucket.scheduled += count;
      if (g.status === DestinationStatus.PUBLISHED) bucket.published += count;
      if (g.status === DestinationStatus.FAILED) bucket.failed += count;
      if (g.status === DestinationStatus.DRAFT) bucket.draft += count;
    }

    sendSuccess(res, {
      cards: {
        totalClients,
        totalConnectedAccounts,
        totalScheduledPosts: statusCounts[PostStatus.SCHEDULED] || 0,
        publishedPosts:
          (statusCounts[PostStatus.PUBLISHED] || 0) +
          (statusCounts[PostStatus.PARTIALLY_PUBLISHED] || 0),
        failedPosts: statusCounts[PostStatus.FAILED] || 0,
        draftPosts: statusCounts[PostStatus.DRAFT] || 0,
        pendingApprovalPosts: statusCounts[PostStatus.PENDING_APPROVAL] || 0,
      },
      platformStats,
      upcomingPosts,
      recentActivities,
    });
  } catch (err) {
    next(err);
  }
});

export const dashboardRoutes = router;
