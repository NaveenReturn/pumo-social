import { Queue } from 'bullmq';
<<<<<<< HEAD
import { createBullMQConnection, isRedisEnabled } from '../config/redis';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { ServiceUnavailableError } from '../utils/errors';
=======
import { createBullMQConnection } from '../config/redis';
import { env } from '../config/env';
import { logger } from '../config/logger';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { QUEUE_NAMES } from './queueNames';

export interface AnalyticsSyncJobData {
  clientId?: string;
  socialAccountId?: string;
  daysBack?: number;
}

<<<<<<< HEAD
export const analyticsQueue: Queue<AnalyticsSyncJobData> | null = isRedisEnabled
  ? new Queue<AnalyticsSyncJobData>(QUEUE_NAMES.ANALYTICS_SYNC, {
      connection: createBullMQConnection(),
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 60_000 },
        removeOnComplete: { count: 200, age: 7 * 24 * 3600 },
        removeOnFail: { count: 500, age: 14 * 24 * 3600 },
      },
    })
  : null;

export async function enqueueAnalyticsSync(data: AnalyticsSyncJobData = {}) {
  if (!analyticsQueue) {
    throw new ServiceUnavailableError(
      'Redis is disabled (REDIS_ENABLED=false). Start Redis to run background analytics sync.'
    );
  }
=======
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
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  return analyticsQueue.add('sync-analytics', data);
}

export async function registerRecurringAnalyticsSync(): Promise<void> {
<<<<<<< HEAD
  if (!analyticsQueue) return;
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
