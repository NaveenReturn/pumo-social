import { Request, Response, NextFunction } from 'express';
import { RoleCode } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/errors';
import { AuthenticatedUser } from '../types/express';

const GLOBAL_AGENCY_ROLES: RoleCode[] = [RoleCode.SUPER_ADMIN, RoleCode.AGENCY_ADMIN];

export function isAgencyWideRole(roleCode: RoleCode): boolean {
  return GLOBAL_AGENCY_ROLES.includes(roleCode);
}

/**
 * Returns the list of clientIds a user is allowed to access,
 * or `null` if the user has agency-wide access across all clients in their agency.
 */
export async function getAccessibleClientIds(user: AuthenticatedUser): Promise<string[] | null> {
  if (isAgencyWideRole(user.roleCode)) {
    return null;
  }
  const memberships = await prisma.clientUser.findMany({
    where: { userId: user.id, client: { agencyId: user.agencyId } },
    select: { clientId: true },
  });
  return memberships.map((m) => m.clientId);
}

/**
 * Verifies strict client-level data isolation before any read or write.
 */
export async function assertClientAccess(
  user: AuthenticatedUser,
  clientId: string
): Promise<void> {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
    select: { id: true, agencyId: true },
  });
  if (!client || client.agencyId !== user.agencyId) {
    throw new NotFoundError('Client not found');
  }

  if (isAgencyWideRole(user.roleCode)) {
    return;
  }

  const membership = await prisma.clientUser.findUnique({
    where: {
      clientId_userId: {
        clientId,
        userId: user.id,
      },
    },
    select: { id: true },
  });

  if (!membership) {
    throw new ForbiddenError('You do not have access to this client');
  }
}

/**
 * Express middleware that extracts clientId from params, query, or body and enforces isolation.
 */
export function enforceClientScope(
  source: 'params' | 'query' | 'body' = 'params',
  field = 'clientId',
  optional = false
) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const container = req[source] as Record<string, unknown> | undefined;
      const clientId = container?.[field];

      if (!clientId || typeof clientId !== 'string') {
        if (optional) return next();
        throw new ForbiddenError(`Missing required client scope (${field})`);
      }

      await assertClientAccess(req.user, clientId);
      next();
    } catch (err) {
      next(err);
    }
  };
}
