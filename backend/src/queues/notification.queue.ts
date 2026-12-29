import { Queue } from 'bullmq';
import { NotificationChannel, NotificationType, RoleCode } from '@prisma/client';
import { createBullMQConnection, isRedisEnabled } from '../config/redis';
import { logger } from '../config/logger';
import { QUEUE_NAMES } from './queueNames';

export interface NotificationJobData {
  mode: 'single' | 'client_stakeholders';
  userId?: string;
  clientId?: string | null;
  type: NotificationType;
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  channel?: NotificationChannel;
  includeRoles?: RoleCode[];
  excludeUserIds?: string[];
  metadata?: Record<string, unknown>;
}

export const notificationQueue: Queue<NotificationJobData> | null = isRedisEnabled
  ? new Queue<NotificationJobData>(QUEUE_NAMES.NOTIFICATIONS, {
      connection: createBullMQConnection(),
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: { count: 500, age: 3 * 24 * 3600 },
        removeOnFail: { count: 500, age: 14 * 24 * 3600 },
      },
    })
  : null;

export async function enqueueNotification(data: NotificationJobData): Promise<void> {
  if (!notificationQueue) return;
  try {
    await notificationQueue.add('dispatch-notification', data);
  } catch (err) {
    logger.error({ err, type: data.type }, 'Failed to enqueue notification job');
  }
}
