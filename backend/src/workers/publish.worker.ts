import { Worker, Job, UnrecoverableError } from 'bullmq';
import {
  ConnectionStatus,
  DestinationStatus,
  JobStatus,
  NotificationType,
  PostStatus,
  Prisma,
  PublishingLogStatus,
} from '@prisma/client';
import { createBullMQConnection } from '../config/redis';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { decryptSecret, encryptSecret } from '../utils/crypto';
import { composeFullCaption } from '../utils/mediaValidation';
import { getPlatformService, PlatformApiError } from '../services/platforms';
import { QUEUE_NAMES, PublishJobData, enqueueNotification } from '../queues';

export async function recomputePostAggregateStatus(postId: string): Promise<void> {
  const destinations = await prisma.postDestination.findMany({
    where: { postId },
    select: { status: true, publishedAt: true },
  });
  if (destinations.length === 0) return;

  const statuses = destinations.map((d) => d.status);
  const allPublished = statuses.every((s) => s === DestinationStatus.PUBLISHED);
  const somePublished = statuses.some((s) => s === DestinationStatus.PUBLISHED);
  const anyProcessing = statuses.some((s) => s === DestinationStatus.PROCESSING);
  const anyScheduled = statuses.some((s) => s === DestinationStatus.SCHEDULED);
  const allCancelled = statuses.every((s) => s === DestinationStatus.CANCELLED);
  const allFailedOrCancelled = statuses.every(
    (s) => s === DestinationStatus.FAILED || s === DestinationStatus.CANCELLED
  );

  let nextStatus: PostStatus;
  let publishedAt: Date | null = null;

  if (allPublished) {
    nextStatus = PostStatus.PUBLISHED;
    publishedAt = new Date();
  } else if (anyProcessing) {
    nextStatus = PostStatus.PROCESSING;
  } else if (somePublished && !anyScheduled) {
    nextStatus = PostStatus.PARTIALLY_PUBLISHED;
    publishedAt = new Date();
  } else if (anyScheduled) {
    nextStatus = PostStatus.SCHEDULED;
  } else if (allCancelled) {
    nextStatus = PostStatus.CANCELLED;
  } else if (allFailedOrCancelled) {
    nextStatus = PostStatus.FAILED;
  } else {
    nextStatus = PostStatus.DRAFT;
  }

  await prisma.post.update({
    where: { id: postId },
    data: {
      status: nextStatus,
      ...(publishedAt ? { publishedAt } : {}),
    },
  });
}

async function processPublishJob(job: Job<PublishJobData>): Promise<void> {
  const { scheduledJobId, postId, postDestinationId, clientId } = job.data;
  const attemptNumber = job.attemptsMade + 1;
  const startedAt = Date.now();

  // 1. Atomic claim to prevent duplicate publishing across workers or reconciliation runs
  const claim = await prisma.postDestination.updateMany({
    where: {
      id: postDestinationId,
      externalPostId: null,
      status: { in: [DestinationStatus.SCHEDULED, DestinationStatus.FAILED] },
    },
    data: {
      status: DestinationStatus.PROCESSING,
      retryCount: attemptNumber - 1,
    },
  });

  if (claim.count === 0) {
    logger.info(
      { postDestinationId, scheduledJobId },
      'Skipping publish job: destination already published, cancelled, or currently processing'
    );
    return;
  }

  await prisma.scheduledJob.updateMany({
    where: { id: scheduledJobId },
    data: {
      status: JobStatus.PROCESSING,
      attempts: attemptNumber,
      lastAttemptAt: new Date(),
    },
  });

  await recomputePostAggregateStatus(postId);

  const destination = await prisma.postDestination.findUnique({
    where: { id: postDestinationId },
    include: {
      socialAccount: true,
      post: {
        include: {
          media: {
            include: { mediaAsset: true },
            orderBy: { sortOrder: 'asc' },
          },
        },
      },
    },
  });

  if (!destination) {
    throw new UnrecoverableError(`PostDestination ${postDestinationId} not found`);
  }

  const { socialAccount, post } = destination;

  await prisma.publishingLog.create({
    data: {
      postId,
      postDestinationId,
      socialAccountId: socialAccount.id,
      scheduledJobId,
      attemptNumber,
      status: PublishingLogStatus.STARTED,
      message: `Starting publish attempt ${attemptNumber} for ${socialAccount.platformType} account "${socialAccount.accountName}"`,
    },
  });

  const platformService = getPlatformService(socialAccount.platformType);

  try {
    // 2. Verify account connection & decrypt token (refresh if nearing expiry and supported)
    if (socialAccount.connectionStatus === ConnectionStatus.DISCONNECTED) {
      throw new PlatformApiError({
        platform: socialAccount.platformType,
        category: 'TOKEN_EXPIRED',
        message: `Social account "${socialAccount.accountName}" is disconnected.`,
      });
    }

    let accessToken = decryptSecret(socialAccount.encryptedAccessToken);
    const refreshToken = socialAccount.encryptedRefreshToken
      ? decryptSecret(socialAccount.encryptedRefreshToken)
      : null;

    const isExpiringSoon =
      socialAccount.tokenExpiresAt &&
      socialAccount.tokenExpiresAt.getTime() <= Date.now() + 5 * 60 * 1000;

    if (isExpiringSoon) {
      if (platformService.refreshToken && refreshToken) {
        const refreshed = await platformService.refreshToken({ accessToken, refreshToken });
        accessToken = refreshed.accessToken;
        await prisma.socialAccount.update({
          where: { id: socialAccount.id },
          data: {
            encryptedAccessToken: encryptSecret(refreshed.accessToken),
            ...(refreshed.refreshToken
              ? { encryptedRefreshToken: encryptSecret(refreshed.refreshToken) }
              : {}),
            tokenExpiresAt: refreshed.tokenExpiresAt ?? socialAccount.tokenExpiresAt,
            connectionStatus: ConnectionStatus.CONNECTED,
            lastError: null,
          },
        });
      } else {
        throw new PlatformApiError({
          platform: socialAccount.platformType,
          category: 'TOKEN_EXPIRED',
          message: `Access token for "${socialAccount.accountName}" has expired and requires OAuth reconnection.`,
        });
      }
    }

    // 3. Compose destination-specific caption + media list
    const hashtags = (destination.customHashtags ?? post.hashtags) as string[] | null;
    const caption = composeFullCaption(destination.customCaption ?? post.baseCaption, hashtags);
    const mediaItems = post.media.map((pm) => ({
      url: pm.mediaAsset.url,
      mimeType: pm.mediaAsset.mimeType,
      mediaType: pm.mediaAsset.mediaType,
      altText: pm.altText,
      fileSizeBytes: pm.mediaAsset.fileSizeBytes,
    }));

    // 4. Execute official platform API call (NEVER simulated)
    const result = await platformService.publish({
      externalAccountId: socialAccount.externalAccountId,
      accessToken,
      caption,
      linkUrl: post.linkUrl,
      media: mediaItems,
      idempotencyKey: destination.idempotencyKey,
    });

    const durationMs = Date.now() - startedAt;

    // 5. Persist success in MySQL
    await prisma.$transaction([
      prisma.postDestination.update({
        where: { id: postDestinationId },
        data: {
          status: DestinationStatus.PUBLISHED,
          publishedAt: new Date(),
          externalPostId: result.externalPostId,
          externalPostUrl: result.externalPostUrl ?? null,
          lastError: null,
          lastErrorCode: null,
          apiResponse: result.rawResponse as Prisma.InputJsonValue,
        },
      }),
      prisma.scheduledJob.update({
        where: { id: scheduledJobId },
        data: {
          status: JobStatus.COMPLETED,
          completedAt: new Date(),
          lastError: null,
        },
      }),
      prisma.publishingLog.create({
        data: {
          postId,
          postDestinationId,
          socialAccountId: socialAccount.id,
          scheduledJobId,
          attemptNumber,
          status: PublishingLogStatus.SUCCEEDED,
          httpStatus: 200,
          message: `Successfully published to ${socialAccount.platformType} (${result.externalPostId})`,
          responseMeta: result.rawResponse as Prisma.InputJsonValue,
          durationMs,
        },
      }),
    ]);

    await recomputePostAggregateStatus(postId);

    await enqueueNotification({
      mode: 'client_stakeholders',
      clientId,
      type: NotificationType.PUBLISH_SUCCESS,
      title: `Post published to ${socialAccount.platformType}`,
      message: `Post "${post.title || post.id}" was published to ${socialAccount.accountName}.`,
      entityType: 'post',
      entityId: postId,
      metadata: {
        postDestinationId,
        externalPostId: result.externalPostId,
        externalPostUrl: result.externalPostUrl,
      },
    });
  } catch (err) {
    const durationMs = Date.now() - startedAt;
    const isPlatformErr = err instanceof PlatformApiError;
    const errorMessage = err instanceof Error ? err.message : String(err);
    const maxAttempts = job.opts.attempts ?? 5;
    const isFinalAttempt = !isPlatformErr
      ? attemptNumber >= maxAttempts
      : !err.retryable || attemptNumber >= maxAttempts;

    const logStatus = isPlatformErr
      ? err.category === 'RATE_LIMITED'
        ? PublishingLogStatus.RATE_LIMITED
        : err.category === 'TOKEN_EXPIRED'
          ? PublishingLogStatus.TOKEN_EXPIRED
          : isFinalAttempt
            ? PublishingLogStatus.FAILED
            : PublishingLogStatus.RETRYING
      : isFinalAttempt
        ? PublishingLogStatus.FAILED
        : PublishingLogStatus.RETRYING;

    // Update social account status if token expired or permissions revoked
    if (isPlatformErr && err.category === 'TOKEN_EXPIRED') {
      await prisma.socialAccount.update({
        where: { id: socialAccount.id },
        data: { connectionStatus: ConnectionStatus.EXPIRED, lastError: errorMessage },
      });
      await enqueueNotification({
        mode: 'client_stakeholders',
        clientId,
        type: NotificationType.TOKEN_EXPIRED,
        title: `Token expired for ${socialAccount.accountName}`,
        message: `Publishing failed because the ${socialAccount.platformType} access token is expired or revoked. Please reconnect the account.`,
        entityType: 'social_account',
        entityId: socialAccount.id,
      });
    } else if (isPlatformErr && err.category === 'PERMISSION_ERROR') {
      await prisma.socialAccount.update({
        where: { id: socialAccount.id },
        data: { connectionStatus: ConnectionStatus.PERMISSION_ERROR, lastError: errorMessage },
      });
    }

    await prisma.publishingLog.create({
      data: {
        postId,
        postDestinationId,
        socialAccountId: socialAccount.id,
        scheduledJobId,
        attemptNumber,
        status: logStatus,
        httpStatus: isPlatformErr ? err.httpStatus ?? null : null,
        platformErrorCode: isPlatformErr ? err.platformErrorCode ?? null : null,
        message: errorMessage,
        responseMeta: isPlatformErr ? (err.rawResponse as Prisma.InputJsonValue) : undefined,
        durationMs,
      },
    });

    if (isFinalAttempt) {
      await prisma.$transaction([
        prisma.postDestination.update({
          where: { id: postDestinationId },
          data: {
            status: DestinationStatus.FAILED,
            lastError: errorMessage,
            lastErrorCode: isPlatformErr ? err.platformErrorCode ?? err.category : 'UNKNOWN',
            retryCount: attemptNumber,
          },
        }),
        prisma.scheduledJob.update({
          where: { id: scheduledJobId },
          data: {
            status: JobStatus.FAILED,
            lastError: errorMessage,
          },
        }),
      ]);

      await recomputePostAggregateStatus(postId);

      await enqueueNotification({
        mode: 'client_stakeholders',
        clientId,
        type: NotificationType.PUBLISH_FAILED,
        title: `Publishing failed on ${socialAccount.platformType}`,
        message: `Failed to publish "${post.title || post.id}" to ${socialAccount.accountName}: ${errorMessage}`,
        entityType: 'post',
        entityId: postId,
        metadata: { postDestinationId, error: errorMessage },
      });

      if (isPlatformErr && !err.retryable) {
        throw new UnrecoverableError(errorMessage);
      }
      throw err;
    }

    // Retryable error: release destination back to SCHEDULED so next retry can claim it
    const nextBackoffMs =
      isPlatformErr && err.retryAfterSeconds
        ? err.retryAfterSeconds * 1000
        : 30_000 * Math.pow(2, attemptNumber - 1);

    await prisma.$transaction([
      prisma.postDestination.update({
        where: { id: postDestinationId },
        data: {
          status: DestinationStatus.SCHEDULED,
          lastError: errorMessage,
          lastErrorCode: isPlatformErr ? err.platformErrorCode ?? err.category : 'TRANSIENT',
          retryCount: attemptNumber,
        },
      }),
      prisma.scheduledJob.update({
        where: { id: scheduledJobId },
        data: {
          status: JobStatus.ENQUEUED,
          nextRetryAt: new Date(Date.now() + nextBackoffMs),
          lastError: errorMessage,
        },
      }),
    ]);

    throw err;
  }
}

export function createPublishWorker(): Worker<PublishJobData> {
  const worker = new Worker<PublishJobData>(QUEUE_NAMES.POST_PUBLISHING, processPublishJob, {
    connection: createBullMQConnection(),
    concurrency: env.PUBLISH_WORKER_CONCURRENCY,
  });

  worker.on('completed', (job) => {
    logger.info({ jobId: job.id, destinationId: job.data.postDestinationId }, 'Publish job completed');
  });

  worker.on('failed', (job, err) => {
    logger.error(
      { jobId: job?.id, destinationId: job?.data?.postDestinationId, err: err.message },
      'Publish job failed'
    );
  });

  return worker;
}
