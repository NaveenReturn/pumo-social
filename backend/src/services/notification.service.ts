import { NotificationChannel, NotificationType, Prisma, RoleCode } from '@prisma/client';
import { prisma } from '../config/prisma';
import { logger } from '../config/logger';
import { sendEmail } from './email/email.service';

export interface CreateNotificationInput {
  userId: string;
  clientId?: string | null;
  type: NotificationType;
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  channel?: NotificationChannel;
  metadata?: Record<string, unknown>;
}

export async function createNotification(input: CreateNotificationInput) {
  const notification = await prisma.notification.create({
    data: {
      userId: input.userId,
      clientId: input.clientId ?? null,
      type: input.type,
      channel: input.channel ?? NotificationChannel.IN_APP,
      title: input.title,
      message: input.message,
      entityType: input.entityType ?? null,
      entityId: input.entityId ?? null,
      metadata: (input.metadata as Prisma.InputJsonValue) ?? undefined,
    },
  });

  if (
    notification.channel === NotificationChannel.EMAIL ||
    notification.channel === NotificationChannel.BOTH
  ) {
    const user = await prisma.user.findUnique({
      where: { id: input.userId },
      select: { email: true },
    });
    if (user?.email) {
      sendEmail({
        to: user.email,
        subject: input.title,
        text: input.message,
      }).catch((err) => {
        logger.error({ err, notificationId: notification.id }, 'Failed to deliver notification email');
      });
    }
  }

  return notification;
}

/**
 * Notify all users assigned to a client (plus agency admins) for client-level events.
 */
export async function notifyClientStakeholders(params: {
  clientId: string;
  type: NotificationType;
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  includeRoles?: RoleCode[];
  excludeUserIds?: string[];
  channel?: NotificationChannel;
  metadata?: Record<string, unknown>;
}): Promise<number> {
  const client = await prisma.client.findUnique({
    where: { id: params.clientId },
    select: { agencyId: true },
  });
  if (!client) return 0;

  const [assigned, agencyAdmins] = await Promise.all([
    prisma.clientUser.findMany({
      where: { clientId: params.clientId, user: { isActive: true } },
      select: { userId: true, user: { select: { role: { select: { code: true } } } } },
    }),
    prisma.user.findMany({
      where: {
        agencyId: client.agencyId,
        isActive: true,
        role: { code: { in: [RoleCode.SUPER_ADMIN, RoleCode.AGENCY_ADMIN] } },
      },
      select: { id: true, role: { select: { code: true } } },
    }),
  ]);

  const exclude = new Set(params.excludeUserIds ?? []);
  const recipientIds = new Set<string>();

  for (const item of assigned) {
    if (params.includeRoles && !params.includeRoles.includes(item.user.role.code)) {
      continue;
    }
    if (!exclude.has(item.userId)) {
      recipientIds.add(item.userId);
    }
  }

  for (const admin of agencyAdmins) {
    if (params.includeRoles && !params.includeRoles.includes(admin.role.code)) {
      continue;
    }
    if (!exclude.has(admin.id)) {
      recipientIds.add(admin.id);
    }
  }

  let count = 0;
  for (const userId of recipientIds) {
    await createNotification({
      userId,
      clientId: params.clientId,
      type: params.type,
      title: params.title,
      message: params.message,
      entityType: params.entityType,
      entityId: params.entityId,
      channel: params.channel ?? NotificationChannel.IN_APP,
      metadata: params.metadata,
    });
    count++;
  }

  return count;
}
