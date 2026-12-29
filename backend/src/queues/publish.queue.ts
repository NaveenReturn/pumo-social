import { Queue } from 'bullmq';
import { JobStatus } from '@prisma/client';
<<<<<<< HEAD
import { createBullMQConnection, isRedisEnabled } from '../config/redis';
=======
import { createBullMQConnection } from '../config/redis';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { prisma } from '../config/prisma';
import { logger } from '../config/logger';
import { QUEUE_NAMES } from './queueNames';

export interface PublishJobData {
  scheduledJobId: string;
  postId: string;
  postDestinationId: string;
  clientId: string;
  idempotencyKey: string;
}

<<<<<<< HEAD
export const publishQueue: Queue<PublishJobData> | null = isRedisEnabled
  ? new Queue<PublishJobData>(QUEUE_NAMES.POST_PUBLISHING, {
      connection: createBullMQConnection(),
      defaultJobOptions: {
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 30_000,
        },
        removeOnComplete: { count: 1000, age: 7 * 24 * 3600 },
        removeOnFail: { count: 2000, age: 30 * 24 * 3600 },
      },
    })
  : null;
=======
export const publishQueue = new Queue<PublishJobData>(QUEUE_NAMES.POST_PUBLISHING, {
  connection: createBullMQConnection(),
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 30_000,
    },
    removeOnComplete: { count: 1000, age: 7 * 24 * 3600 },
    removeOnFail: { count: 2000, age: 30 * 24 * 3600 },
  },
});
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

export async function enqueuePublishDestinationJob(params: {
  postId: string;
  postDestinationId: string;
  clientId: string;
  idempotencyKey: string;
  scheduledFor: Date;
  maxAttempts?: number;
}) {
  const bullmqJobId = `pub-${params.postDestinationId}-${Date.now()}`;
  const delayMs = Math.max(0, params.scheduledFor.getTime() - Date.now());

  // Cancel any prior active ScheduledJob rows for this destination before creating the new one
  const priorJobs = await prisma.scheduledJob.findMany({
    where: {
      postDestinationId: params.postDestinationId,
      status: { in: [JobStatus.PENDING, JobStatus.ENQUEUED] },
    },
  });

  for (const prior of priorJobs) {
    await cancelBullMQJobById(prior.bullmqJobId);
    await prisma.scheduledJob.update({
      where: { id: prior.id },
      data: { status: JobStatus.CANCELLED, cancelledAt: new Date() },
    });
  }

  // Persist in MySQL FIRST (permanent source of truth)
  const dbJob = await prisma.scheduledJob.create({
    data: {
      postId: params.postId,
      postDestinationId: params.postDestinationId,
      clientId: params.clientId,
      queueName: QUEUE_NAMES.POST_PUBLISHING,
      bullmqJobId,
      idempotencyKey: `${params.idempotencyKey}:${Date.now()}`,
      scheduledFor: params.scheduledFor,
      status: JobStatus.PENDING,
      maxAttempts: params.maxAttempts ?? 5,
      payload: {
        postId: params.postId,
        postDestinationId: params.postDestinationId,
        clientId: params.clientId,
      },
    },
  });

<<<<<<< HEAD
  if (!publishQueue) {
    logger.warn(
      { scheduledJobId: dbJob.id },
      'REDIS_ENABLED=false -> publish job saved in MySQL as PENDING until Redis is enabled'
    );
    return dbJob;
  }

=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  try {
    await publishQueue.add(
      'publish-destination',
      {
        scheduledJobId: dbJob.id,
        postId: params.postId,
        postDestinationId: params.postDestinationId,
        clientId: params.clientId,
        idempotencyKey: params.idempotencyKey,
      },
      {
        jobId: bullmqJobId,
        delay: delayMs,
        attempts: params.maxAttempts ?? 5,
      }
    );

    await prisma.scheduledJob.update({
      where: { id: dbJob.id },
      data: { status: JobStatus.ENQUEUED },
    });
  } catch (err) {
    // Even if Redis is temporarily down, MySQL retains status=PENDING and reconciler will recover it!
    logger.error(
      { err, scheduledJobId: dbJob.id },
      'Failed to push publish job to Redis; MySQL retained PENDING state for reconciler recovery'
    );
  }

  return dbJob;
}

export async function cancelBullMQJobById(bullmqJobId: string): Promise<void> {
<<<<<<< HEAD
  if (!publishQueue) return;
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  try {
    const job = await publishQueue.getJob(bullmqJobId);
    if (job) {
      const state = await job.getState();
      if (
        state === 'delayed' ||
        state === 'waiting' ||
        state === 'prioritized' ||
        state === 'waiting-children'
      ) {
        await job.remove();
      }
    }
  } catch (err) {
    logger.warn({ err, bullmqJobId }, 'Could not remove BullMQ job during cancellation');
  }
}

export async function cancelDestinationJobs(postDestinationId: string): Promise<void> {
  const activeJobs = await prisma.scheduledJob.findMany({
    where: {
      postDestinationId,
      status: { in: [JobStatus.PENDING, JobStatus.ENQUEUED] },
    },
  });

  for (const job of activeJobs) {
    await cancelBullMQJobById(job.bullmqJobId);
    await prisma.scheduledJob.update({
      where: { id: job.id },
      data: { status: JobStatus.CANCELLED, cancelledAt: new Date() },
    });
  }
}
