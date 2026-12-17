import { Queue } from 'bullmq';
import { createBullMQConnection } from '../config/redis';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { QUEUE_NAMES } from './queueNames';

export interface AnalyticsSyncJobData {
  clientId?: string;
  socialAccountId?: string;
  daysBack?: number;
}

export const analyticsQueue = new Queue<AnalyticsSyncJobData>(QUEUE_NAMES.ANALYTICS_SYNC, {
  connection: createBullMQConnection(),
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 60_000 },
    removeOnComplete: { count: 200, age: 7 * 24 * 3600 },
    removeOnFail: { count: 500, age: 14 * 24 * 3600 },
  },
});

export async function enqueueAnalyticsSync(data: AnalyticsSyncJobData = {}) {
  return analyticsQueue.add('sync-analytics', data);
}

export async function registerRecurringAnalyticsSync(): Promise<void> {
  try {
    await analyticsQueue.add(
      'scheduled-analytics-sync',
      { daysBack: 7 },
      {
        repeat: { pattern: env.ANALYTICS_SYNC_CRON },
        jobId: 'recurring-analytics-sync',
      }
    );
    logger.info({ cron: env.ANALYTICS_SYNC_CRON }, 'Registered recurring analytics sync schedule');
  } catch (err) {
    logger.error({ err }, 'Failed to register recurring analytics sync');
  }
}
