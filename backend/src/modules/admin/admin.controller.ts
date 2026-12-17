import { Request, Response, NextFunction } from 'express';
import { JobStatus, RoleCode } from '@prisma/client';
import { parsePagination, sendPaginated, sendSuccess } from '../../utils/response';
import * as service from './admin.service';

export async function listUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>);
    const { items, total } = await service.listUsers(req.user!, {
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      roleCode:
        typeof req.query.roleCode === 'string'
          ? (req.query.roleCode.toUpperCase() as RoleCode)
          : undefined,
      isActive: typeof req.query.isActive === 'string' ? req.query.isActive : undefined,
      skip,
      limit,
    });
    sendPaginated(res, items, { page, limit, total });
  } catch (err) {
    next(err);
  }
}

export async function createUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await service.createUser(req.user!, req.body);
    sendSuccess(res, user, 'User created', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await service.updateUser(req.user!, String(req.params.userId), req.body);
    sendSuccess(res, user, 'User updated');
  } catch (err) {
    next(err);
  }
}

export async function listRoles(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await service.listRolesAndPermissions();
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function updateRolePermissions(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.updateRolePermissions(
      req.user!,
      String(req.params.roleId),
      req.body.permissionCodes
    );
    sendSuccess(res, result, 'Role permissions updated');
  } catch (err) {
    next(err);
  }
}

export async function getJobs(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>);
    const result = await service.getJobsOverview({
      status:
        typeof req.query.status === 'string'
          ? (req.query.status.toUpperCase() as JobStatus)
          : undefined,
      clientId: typeof req.query.clientId === 'string' ? req.query.clientId : undefined,
      skip,
      limit,
    });
    res.status(200).json({
      success: true,
      message: 'Success',
      data: result.items,
      meta: {
        page,
        limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / limit)),
        queues: result.queueStats,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getFailedJobs(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>);
    const result = await service.getJobsOverview({
      status: JobStatus.FAILED,
      clientId: typeof req.query.clientId === 'string' ? req.query.clientId : undefined,
      skip,
      limit,
    });
    sendPaginated(res, result.items, { page, limit, total: result.total });
  } catch (err) {
    next(err);
  }
}

export async function retryJob(req: Request, res: Response, next: NextFunction) {
  try {
    const newJob = await service.retryScheduledJob(req.user!, String(req.params.scheduledJobId));
    sendSuccess(res, newJob, 'Job requeued for publishing');
  } catch (err) {
    next(err);
  }
}

export async function reconcileJobs(req: Request, res: Response, next: NextFunction) {
  try {
    const summary = await service.triggerManualReconcile(req.user!);
    sendSuccess(res, summary, 'Job reconciliation complete');
  } catch (err) {
    next(err);
  }
}

export async function getIntegrations(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await service.getIntegrationsOverview();
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function listAuditLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>);
    const { items, total } = await service.listAuditLogs({
      clientId: typeof req.query.clientId === 'string' ? req.query.clientId : undefined,
      userId: typeof req.query.userId === 'string' ? req.query.userId : undefined,
      action: typeof req.query.action === 'string' ? req.query.action : undefined,
      resourceType: typeof req.query.resourceType === 'string' ? req.query.resourceType : undefined,
      skip,
      limit,
    });
    sendPaginated(res, items, { page, limit, total });
  } catch (err) {
    next(err);
  }
}

export async function listSettings(_req: Request, res: Response, next: NextFunction) {
  try {
    const settings = await service.listSettings();
    sendSuccess(res, settings);
  } catch (err) {
    next(err);
  }
}

export async function upsertSetting(req: Request, res: Response, next: NextFunction) {
  try {
    const setting = await service.upsertSetting(req.user!, String(req.params.key), req.body);
    sendSuccess(res, setting, 'Setting updated');
  } catch (err) {
    next(err);
  }
}
