import { Worker, Job } from 'bullmq';
import { createBullMQConnection } from '../config/redis';
import { logger } from '../config/logger';
import { createNotification, notifyClientStakeholders } from '../services/notification.service';
import { QUEUE_NAMES, NotificationJobData } from '../queues';

async function processNotificationJob(job: Job<NotificationJobData>): Promise<void> {
  const data = job.data;

  if (data.mode === 'single' && data.userId) {
    await createNotification({
      userId: data.userId,
      clientId: data.clientId ?? null,
      type: data.type,
      title: data.title,
      message: data.message,
      entityType: data.entityType,
      entityId: data.entityId,
      channel: data.channel,
      metadata: data.metadata,
    });
    return;
  }

  if (data.mode === 'client_stakeholders' && data.clientId) {
    await notifyClientStakeholders({
      clientId: data.clientId,
      type: data.type,
      title: data.title,
      message: data.message,
      entityType: data.entityType,
      entityId: data.entityId,
      includeRoles: data.includeRoles,
      excludeUserIds: data.excludeUserIds,
      channel: data.channel,
      metadata: data.metadata,
    });
  }
}

export function createNotificationWorker(): Worker<NotificationJobData> {
  const worker = new Worker<NotificationJobData>(
    QUEUE_NAMES.NOTIFICATIONS,
    processNotificationJob,
    {
      connection: createBullMQConnection(),
      concurrency: 10,
    }
  );

  worker.on('failed', (job, err) => {
    logger.error({ jobId: job?.id, err: err.message }, 'Notification worker job failed');
  });

  return worker;
}
