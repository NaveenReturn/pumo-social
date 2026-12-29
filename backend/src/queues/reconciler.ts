import { ConnectionStatus, DestinationStatus, JobStatus, NotificationType } from '@prisma/client';
import { prisma } from '../config/prisma';
<<<<<<< HEAD
import { isRedisEnabled, redisClient } from '../config/redis';
=======
import { redisClient } from '../config/redis';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { env } from '../config/env';
import { logger } from '../config/logger';
import { publishQueue } from './publish.queue';
import { enqueueNotification } from './notification.queue';

let reconcilerTimer: NodeJS.Timeout | null = null;
let isReconciling = false;

/**
 * Reconciles MySQL scheduled_jobs (permanent source of truth) with Redis BullMQ.
 * Guarantees scheduled posts survive Redis flushes, crashes, or backend restarts.
 */
export async function runJobReconciliation(): Promise<{
  reEnqueued: number;
  recoveredStale: number;
  upcomingNotified: number;
  expiringTokensNotified: number;
}> {
<<<<<<< HEAD
  if (!isRedisEnabled || !publishQueue || !redisClient) {
    return { reEnqueued: 0, recoveredStale: 0, upcomingNotified: 0, expiringTokensNotified: 0 };
  }

=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  if (isReconciling) {
    return { reEnqueued: 0, recoveredStale: 0, upcomingNotified: 0, expiringTokensNotified: 0 };
  }

  isReconciling = true;
  let reEnqueued = 0;
  let recoveredStale = 0;
  let upcomingNotified = 0;
  let expiringTokensNotified = 0;

  try {
    // 1. Re-enqueue PENDING or ENQUEUED jobs that are missing from Redis
    const activeDbJobs = await prisma.scheduledJob.findMany({
      where: {
        status: { in: [JobStatus.PENDING, JobStatus.ENQUEUED] },
        postDestination: {
          status: DestinationStatus.SCHEDULED,
          externalPostId: null,
        },
      },
      include: {
        postDestination: { select: { idempotencyKey: true } },
      },
      take: 250,
    });

    for (const dbJob of activeDbJobs) {
      const existing = await publishQueue.getJob(dbJob.bullmqJobId);
      if (!existing) {
        const delay = Math.max(0, dbJob.scheduledFor.getTime() - Date.now());
        await publishQueue.add(
          'publish-destination',
          {
            scheduledJobId: dbJob.id,
            postId: dbJob.postId,
            postDestinationId: dbJob.postDestinationId,
            clientId: dbJob.clientId,
            idempotencyKey: dbJob.postDestination.idempotencyKey,
          },
          {
            jobId: dbJob.bullmqJobId,
            delay,
            attempts: dbJob.maxAttempts,
          }
        );

        if (dbJob.status !== JobStatus.ENQUEUED) {
          await prisma.scheduledJob.update({
            where: { id: dbJob.id },
            data: { status: JobStatus.ENQUEUED },
          });
        }
        reEnqueued++;
      }
    }

    // 2. Recover stale PROCESSING jobs stuck > 15 minutes with no externalPostId
    const staleThreshold = new Date(Date.now() - 15 * 60 * 1000);
    const staleJobs = await prisma.scheduledJob.findMany({
      where: {
        status: JobStatus.PROCESSING,
        updatedAt: { lt: staleThreshold },
        postDestination: { externalPostId: null },
      },
      include: { postDestination: true },
      take: 50,
    });

    for (const stale of staleJobs) {
      if (stale.attempts < stale.maxAttempts) {
        const newBullId = `pub-recover-${stale.postDestinationId}-${Date.now()}`;
        await prisma.$transaction([
          prisma.postDestination.update({
            where: { id: stale.postDestinationId },
            data: { status: DestinationStatus.SCHEDULED },
          }),
          prisma.scheduledJob.update({
            where: { id: stale.id },
            data: {
              bullmqJobId: newBullId,
              status: JobStatus.ENQUEUED,
              lastError: 'Recovered from stale PROCESSING state after worker interruption',
            },
          }),
        ]);

        await publishQueue.add(
          'publish-destination',
          {
            scheduledJobId: stale.id,
            postId: stale.postId,
            postDestinationId: stale.postDestinationId,
            clientId: stale.clientId,
            idempotencyKey: stale.postDestination.idempotencyKey,
          },
          {
            jobId: newBullId,
            delay: 5000,
            attempts: Math.max(1, stale.maxAttempts - stale.attempts),
          }
        );
        recoveredStale++;
      }
    }

    // 3. Upcoming scheduled post notifications (within next 30 minutes)
    const now = new Date();
    const soon = new Date(Date.now() + 30 * 60 * 1000);
    const upcomingPosts = await prisma.post.findMany({
      where: {
        status: 'SCHEDULED',
        scheduledAt: { gte: now, lte: soon },
      },
      select: { id: true, clientId: true, title: true, scheduledAt: true },
      take: 50,
    });

    for (const post of upcomingPosts) {
      const dedupeKey = `notif:upcoming:${post.id}`;
      const acquired = await redisClient.set(dedupeKey, '1', 'EX', 3600, 'NX');
      if (acquired) {
        await enqueueNotification({
          mode: 'client_stakeholders',
          clientId: post.clientId,
          type: NotificationType.UPCOMING_SCHEDULED,
          title: 'Upcoming scheduled post',
          message: `Post "${post.title || post.id}" is scheduled to publish at ${post.scheduledAt?.toISOString()}.`,
          entityType: 'post',
          entityId: post.id,
        });
        upcomingNotified++;
      }
    }

    // 4. Expiring social account tokens (within next 7 days)
    const warningCutoff = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const expiringAccounts = await prisma.socialAccount.findMany({
      where: {
        connectionStatus: ConnectionStatus.CONNECTED,
        tokenExpiresAt: { not: null, lte: warningCutoff },
      },
      select: {
        id: true,
        clientId: true,
        accountName: true,
        platformType: true,
        tokenExpiresAt: true,
      },
      take: 100,
    });

    for (const account of expiringAccounts) {
      const isAlreadyExpired = account.tokenExpiresAt && account.tokenExpiresAt <= now;
      if (isAlreadyExpired) {
        await prisma.socialAccount.update({
          where: { id: account.id },
          data: {
            connectionStatus: ConnectionStatus.EXPIRED,
            lastError: 'OAuth access token expired',
          },
        });
      }

      const dayStamp = now.toISOString().slice(0, 10);
      const dedupeKey = `notif:token-expiry:${account.id}:${dayStamp}`;
      const acquired = await redisClient.set(dedupeKey, '1', 'EX', 24 * 3600, 'NX');
      if (acquired) {
        await enqueueNotification({
          mode: 'client_stakeholders',
          clientId: account.clientId,
          type: NotificationType.TOKEN_EXPIRED,
          title: isAlreadyExpired
            ? `Social account token expired (${account.platformType})`
            : `Social account token expiring soon (${account.platformType})`,
          message: isAlreadyExpired
            ? `Access token for ${account.accountName} (${account.platformType}) has expired. Please reconnect the account to resume publishing.`
            : `Access token for ${account.accountName} (${account.platformType}) expires on ${account.tokenExpiresAt?.toISOString()}. Please refresh or reconnect.`,
          entityType: 'social_account',
          entityId: account.id,
        });
        expiringTokensNotified++;
      }
    }

    if (reEnqueued > 0 || recoveredStale > 0) {
      logger.info(
        { reEnqueued, recoveredStale, upcomingNotified, expiringTokensNotified },
        'Reconciliation cycle recovered scheduled jobs'
      );
    }
  } catch (err) {
    logger.error({ err }, 'Error during scheduled job reconciliation');
  } finally {
    isReconciling = false;
  }

  return { reEnqueued, recoveredStale, upcomingNotified, expiringTokensNotified };
}

export function startJobReconciler(): void {
<<<<<<< HEAD
  if (!isRedisEnabled || !publishQueue || !redisClient) {
    logger.warn('REDIS_ENABLED=false -> skipping MySQL -> BullMQ job reconciler');
    return;
  }
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  if (reconcilerTimer) return;
  runJobReconciliation().catch(() => undefined);
  reconcilerTimer = setInterval(() => {
    runJobReconciliation().catch(() => undefined);
  }, env.RECONCILER_INTERVAL_MS);
  logger.info({ intervalMs: env.RECONCILER_INTERVAL_MS }, 'Started MySQL -> BullMQ job reconciler');
}

export function stopJobReconciler(): void {
  if (reconcilerTimer) {
    clearInterval(reconcilerTimer);
    reconcilerTimer = null;
  }
}
