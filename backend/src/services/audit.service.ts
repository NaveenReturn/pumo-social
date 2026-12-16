import { Request } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { logger } from '../config/logger';

export interface AuditEntryInput {
  userId?: string | null;
  clientId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  previousData?: unknown;
  newData?: unknown;
  metadata?: unknown;
}

export async function recordAuditLog(input: AuditEntryInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        clientId: input.clientId ?? null,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId ?? null,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
        previousData: (input.previousData as Prisma.InputJsonValue) ?? undefined,
        newData: (input.newData as Prisma.InputJsonValue) ?? undefined,
        metadata: (input.metadata as Prisma.InputJsonValue) ?? undefined,
      },
    });
  } catch (err) {
    logger.error({ err, action: input.action }, 'Failed to write audit log');
  }
}

export function extractRequestAuditMeta(req: Request): {
  userId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
} {
  return {
    userId: req.user?.id ?? null,
    ipAddress: (req.ip || req.socket.remoteAddress || null) as string | null,
    userAgent: (req.headers['user-agent'] || null) as string | null,
  };
}
