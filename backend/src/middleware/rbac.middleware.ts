import { Request, Response, NextFunction } from 'express';
import { RoleCode } from '@prisma/client';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

export function requireRoles(...allowedRoles: RoleCode[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }
    if (!allowedRoles.includes(req.user.roleCode)) {
      return next(
        new ForbiddenError(
          `This action requires one of the following roles: ${allowedRoles.join(', ')}`
        )
      );
    }
    next();
  };
}

export function requirePermissions(...requiredPermissions: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }
    if (req.user.roleCode === RoleCode.SUPER_ADMIN) {
      return next();
    }
    const missing = requiredPermissions.filter((perm) => !req.user!.permissions.includes(perm));
    if (missing.length > 0) {
      return next(new ForbiddenError(`Missing required permission(s): ${missing.join(', ')}`));
    }
    next();
  };
}
