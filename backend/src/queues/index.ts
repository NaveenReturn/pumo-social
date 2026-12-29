<<<<<<< HEAD
import { QUEUE_NAMES } from './queueNames';
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { publishQueue } from './publish.queue';
import { notificationQueue } from './notification.queue';
import { analyticsQueue } from './analytics.queue';

export * from './queueNames';
export * from './publish.queue';
export * from './notification.queue';
export * from './analytics.queue';
export * from './reconciler';

export async function getAllQueueStats() {
  const queues = [
<<<<<<< HEAD
    { name: QUEUE_NAMES.POST_PUBLISHING, instance: publishQueue },
    { name: QUEUE_NAMES.NOTIFICATIONS, instance: notificationQueue },
    { name: QUEUE_NAMES.ANALYTICS_SYNC, instance: analyticsQueue },
=======
    { name: publishQueue.name, instance: publishQueue },
    { name: notificationQueue.name, instance: notificationQueue },
    { name: analyticsQueue.name, instance: analyticsQueue },
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  ];

  return Promise.all(
    queues.map(async ({ name, instance }) => {
<<<<<<< HEAD
      if (!instance) {
        return {
          name,
          counts: { waiting: 0, active: 0, delayed: 0, completed: 0, failed: 0, paused: 0 },
        };
      }
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      const counts = await instance.getJobCounts(
        'waiting',
        'active',
        'delayed',
        'completed',
        'failed',
        'paused'
      );
      return { name, counts };
    })
  );
}

export async function closeAllQueues(): Promise<void> {
<<<<<<< HEAD
  const closers = [publishQueue, notificationQueue, analyticsQueue]
    .filter((q): q is NonNullable<typeof q> => Boolean(q))
    .map((q) => q.close());
  await Promise.all(closers);
=======
  await Promise.all([publishQueue.close(), notificationQueue.close(), analyticsQueue.close()]);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
}
