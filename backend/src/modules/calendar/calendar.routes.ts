import { Request, Response, NextFunction, Router } from 'express';
import { PlatformType, PostStatus, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { assertClientAccess, getAccessibleClientIds } from '../../middleware/clientScope.middleware';
import { sendSuccess } from '../../utils/response';
import { BadRequestError } from '../../utils/errors';

async function getCalendarPosts(req: Request, res: Response, next: NextFunction) {
  try {
    const view = (typeof req.query.view === 'string' ? req.query.view : 'month').toLowerCase();
    const timezone =
      typeof req.query.timezone === 'string' && req.query.timezone
        ? req.query.timezone
        : req.user!.timezone || 'UTC';

    const anchorDate =
      typeof req.query.date === 'string' && req.query.date ? new Date(req.query.date) : new Date();
    if (Number.isNaN(anchorDate.getTime())) {
      throw new BadRequestError('Invalid date parameter');
    }

    let from: Date;
    let to: Date;
    if (typeof req.query.from === 'string' && typeof req.query.to === 'string') {
      from = new Date(req.query.from);
      to = new Date(req.query.to);
    } else if (view === 'day') {
      from = new Date(Date.UTC(anchorDate.getUTCFullYear(), anchorDate.getUTCMonth(), anchorDate.getUTCDate(), 0, 0, 0));
      to = new Date(Date.UTC(anchorDate.getUTCFullYear(), anchorDate.getUTCMonth(), anchorDate.getUTCDate(), 23, 59, 59, 999));
    } else if (view === 'week') {
      const dayOfWeek = anchorDate.getUTCDay();
      from = new Date(Date.UTC(anchorDate.getUTCFullYear(), anchorDate.getUTCMonth(), anchorDate.getUTCDate() - dayOfWeek, 0, 0, 0));
      to = new Date(from.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);
    } else {
      // month
      from = new Date(Date.UTC(anchorDate.getUTCFullYear(), anchorDate.getUTCMonth(), 1, 0, 0, 0));
      to = new Date(Date.UTC(anchorDate.getUTCFullYear(), anchorDate.getUTCMonth() + 1, 0, 23, 59, 59, 999));
    }

    const clientId = typeof req.query.clientId === 'string' ? req.query.clientId : undefined;
    if (clientId) {
      await assertClientAccess(req.user!, clientId);
    }
    const accessibleIds = await getAccessibleClientIds(req.user!);

    const platformType =
      typeof req.query.platformType === 'string'
        ? (req.query.platformType.toUpperCase() as PlatformType)
        : undefined;
    const status =
      typeof req.query.status === 'string'
        ? (req.query.status.toUpperCase() as PostStatus)
        : undefined;

    const where: Prisma.PostWhereInput = {
      client: { agencyId: req.user!.agencyId },
      ...(clientId
        ? { clientId }
        : accessibleIds !== null
          ? { clientId: { in: accessibleIds } }
          : {}),
      ...(status ? { status } : {}),
      ...(platformType ? { destinations: { some: { platformType } } } : {}),
      OR: [
        { scheduledAt: { gte: from, lte: to } },
        { publishedAt: { gte: from, lte: to } },
      ],
    };

    const posts = await prisma.post.findMany({
      where,
      orderBy: [{ scheduledAt: 'asc' }, { publishedAt: 'asc' }],
      include: {
        client: { select: { id: true, clientCode: true, name: true, timezone: true } },
        destinations: {
          include: {
            socialAccount: {
              select: { id: true, platformType: true, accountName: true, username: true },
            },
          },
        },
        media: {
          include: { mediaAsset: { select: { id: true, url: true, mediaType: true } } },
          orderBy: { sortOrder: 'asc' },
          take: 1,
        },
      },
    });

    sendSuccess(res, {
      view,
      timezone,
      range: { from: from.toISOString(), to: to.toISOString() },
      items: posts,
    });
  } catch (err) {
    next(err);
  }
}

const router = Router();
router.use(authenticate);
router.get('/', requirePermissions('posts:read'), getCalendarPosts);

export const calendarRoutes = router;
