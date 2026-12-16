import 'dotenv/config';
import { Worker } from 'bullmq';
import { logger } from '../config/logger';
import { disconnectPrisma } from '../config/prisma';
import { closeRedis } from '../config/redis';
import {
  closeAllQueues,
  registerRecurringAnalyticsSync,
  startJobReconciler,
  stopJobReconciler,
} from '../queues';
import { createPublishWorker } from './publish.worker';
import { createNotificationWorker } from './notification.worker';
import { createAnalyticsWorker } from './analytics.worker';

export function startAllWorkers(): Worker[] {
  const publishWorker = createPublishWorker();
  const notificationWorker = createNotificationWorker();
  const analyticsWorker = createAnalyticsWorker();

  registerRecurringAnalyticsSync().catch(() => undefined);
  startJobReconciler();

  logger.info('All background workers (publish, notification, analytics) started');
  return [publishWorker, notificationWorker, analyticsWorker];
}

// Run standalone worker process when invoked directly (e.g. npm run dev:worker / start:worker)
if (require.main === module) {
  const workers = startAllWorkers();

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutting down standalone worker process...');
    stopJobReconciler();
    await Promise.all(workers.map((w) => w.close()));
    await closeAllQueues();
    await closeRedis();
    await disconnectPrisma();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}
