import { Request, Response, NextFunction } from 'express';
import { PlatformType, PostStatus } from '@prisma/client';
import { parsePagination, sendPaginated, sendSuccess } from '../../utils/response';
import * as service from './posts.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>);
    const { items, total } = await service.listPosts(req.user!, {
      clientId: typeof req.query.clientId === 'string' ? req.query.clientId : undefined,
      status:
        typeof req.query.status === 'string'
          ? (req.query.status.toUpperCase() as PostStatus)
          : undefined,
      platformType:
        typeof req.query.platformType === 'string'
          ? (req.query.platformType.toUpperCase() as PlatformType)
          : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      from: typeof req.query.from === 'string' ? req.query.from : undefined,
      to: typeof req.query.to === 'string' ? req.query.to : undefined,
      skip,
      limit,
    });
    sendPaginated(res, items, { page, limit, total });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await service.createPost(req.user!, req.body);
    sendSuccess(res, post, 'Post created', 201);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await service.getPostById(req.user!, String(req.params.postId));
    sendSuccess(res, post);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await service.updatePost(req.user!, String(req.params.postId), req.body);
    sendSuccess(res, post, 'Post updated');
  } catch (err) {
    next(err);
  }
}

export async function schedule(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await service.schedulePost(
      req.user!,
      String(req.params.postId),
      new Date(req.body.scheduledAt),
      req.body.timezone
    );
    sendSuccess(res, post, 'Post scheduled for automated publishing');
  } catch (err) {
    next(err);
  }
}

export async function publishNow(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await service.publishPostNow(req.user!, String(req.params.postId));
    sendSuccess(res, post, 'Post queued for immediate publishing');
  } catch (err) {
    next(err);
  }
}

export async function reschedule(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await service.schedulePost(
      req.user!,
      String(req.params.postId),
      new Date(req.body.scheduledAt),
      req.body.timezone
    );
    sendSuccess(res, post, 'Post rescheduled');
  } catch (err) {
    next(err);
  }
}

export async function cancel(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await service.cancelScheduledPost(req.user!, String(req.params.postId));
    sendSuccess(res, post, 'Scheduled post cancelled');
  } catch (err) {
    next(err);
  }
}

export async function retryFailed(req: Request, res: Response, next: NextFunction) {
  try {
    const post = await service.retryFailedDestinations(req.user!, String(req.params.postId));
    sendSuccess(res, post, 'Failed destinations queued for retry');
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deletePost(req.user!, String(req.params.postId));
    sendSuccess(res, null, 'Post deleted');
  } catch (err) {
    next(err);
  }
}

export async function logs(req: Request, res: Response, next: NextFunction) {
  try {
    const items = await service.getPostLogs(req.user!, String(req.params.postId));
    sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}
