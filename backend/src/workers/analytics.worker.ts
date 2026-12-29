import { Worker, Job } from 'bullmq';
import { ConnectionStatus, Prisma } from '@prisma/client';
import { createBullMQConnection } from '../config/redis';
import { prisma } from '../config/prisma';
import { logger } from '../config/logger';
import { decryptSecret } from '../utils/crypto';
import { getPlatformService, PlatformApiError } from '../services/platforms';
import { QUEUE_NAMES, AnalyticsSyncJobData } from '../queues';

async function processAnalyticsSyncJob(job: Job<AnalyticsSyncJobData>): Promise<void> {
  const { clientId, socialAccountId, daysBack = 7 } = job.data;

  const accounts = await prisma.socialAccount.findMany({
    where: {
      connectionStatus: ConnectionStatus.CONNECTED,
      ...(clientId ? { clientId } : {}),
      ...(socialAccountId ? { id: socialAccountId } : {}),
    },
  });

  const until = new Date();
  const since = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000);
  const metricDate = new Date(until.toISOString().slice(0, 10));

  for (const account of accounts) {
    try {
      const accessToken = decryptSecret(account.encryptedAccessToken);
      const service = getPlatformService(account.platformType);
      const snapshot = await service.fetchAccountAnalytics({
        externalAccountId: account.externalAccountId,
        accessToken,
        since,
        until,
      });

      // Count published posts in our DB for this account in the date range if platform did not return it
      const dbPublishedCount = await prisma.postDestination.count({
        where: {
          socialAccountId: account.id,
          status: 'PUBLISHED',
          publishedAt: { gte: since, lte: until },
        },
      });

      await prisma.analytics.create({
        data: {
          clientId: account.clientId,
          socialAccountId: account.id,
          platformType: account.platformType,
          metricDate,
          postsPublished: snapshot.postsPublished ?? dbPublishedCount,
          reach: snapshot.reach,
          impressions: snapshot.impressions,
          likes: snapshot.likes,
<<<<<<< HEAD
          comments: snapshot.comments,    
=======
          comments: snapshot.comments,
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
          shares: snapshot.shares,
          saves: snapshot.saves,
          clicks: snapshot.clicks,
          engagement: snapshot.engagement,
          engagementRate: snapshot.engagementRate,
          followersCount: snapshot.followersCount,
          unavailableMetrics: snapshot.unavailableMetrics as Prisma.InputJsonValue,
          rawMetrics: snapshot.rawMetrics as Prisma.InputJsonValue,
          syncedAt: new Date(),
        },
      });

      await prisma.socialAccount.update({
        where: { id: account.id },
        data: { lastSyncedAt: new Date() },
      });
    } catch (err) {
      logger.warn(
        {
          socialAccountId: account.id,
          platform: account.platformType,
          err: err instanceof Error ? err.message : String(err),
        },
        'Analytics sync failed for social account'
      );
      if (err instanceof PlatformApiError && err.category === 'TOKEN_EXPIRED') {
        await prisma.socialAccount.update({
          where: { id: account.id },
          data: { connectionStatus: ConnectionStatus.EXPIRED, lastError: err.message },
        });
      }
    }
  }
}

export function createAnalyticsWorker(): Worker<AnalyticsSyncJobData> {
  const worker = new Worker<AnalyticsSyncJobData>(
    QUEUE_NAMES.ANALYTICS_SYNC,
    processAnalyticsSyncJob,
    {
      connection: createBullMQConnection(),
      concurrency: 3,
    }
  );

  worker.on('completed', (job) => {
    logger.info({ jobId: job.id }, 'Analytics sync job completed');
  });

  worker.on('failed', (job, err) => {
    logger.error({ jobId: job?.id, err: err.message }, 'Analytics sync job failed');
  });

  return worker;
}
