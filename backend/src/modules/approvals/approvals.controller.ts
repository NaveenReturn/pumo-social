import { Request, Response, NextFunction } from 'express';
import { ApprovalDecision } from '@prisma/client';
import { parsePagination, sendPaginated, sendSuccess } from '../../utils/response';
import * as service from './approvals.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>);
    const { items, total } = await service.listApprovals(req.user!, {
      clientId: typeof req.query.clientId === 'string' ? req.query.clientId : undefined,
      decision:
        typeof req.query.decision === 'string'
          ? (req.query.decision.toUpperCase() as ApprovalDecision)
          : undefined,
      skip,
      limit,
    });
    sendPaginated(res, items, { page, limit, total });
  } catch (err) {
    next(err);
  }
}

export async function submit(req: Request, res: Response, next: NextFunction) {
  try {
    const approval = await service.submitPostForApproval(req.user!, String(req.params.postId));
    sendSuccess(res, approval, 'Post submitted for approval', 201);
  } catch (err) {
    next(err);
  }
}

export async function approve(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await service.decideApproval(
      req.user!,
      String(req.params.approvalId),
      'APPROVED',
      req.body.comments
    );
    sendSuccess(res, updated, 'Post approved');
  } catch (err) {
    next(err);
  }
}

export async function reject(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await service.decideApproval(
      req.user!,
      String(req.params.approvalId),
      'REJECTED',
      req.body.comments
    );
    sendSuccess(res, updated, 'Post rejected');
  } catch (err) {
    next(err);
  }
}

export async function history(req: Request, res: Response, next: NextFunction) {
  try {
    const items = await service.getPostApprovalHistory(req.user!, String(req.params.postId));
    sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}
