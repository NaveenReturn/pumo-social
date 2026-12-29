import { QUEUE_NAMES } from './queueNames';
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
    { name: QUEUE_NAMES.POST_PUBLISHING, instance: publishQueue },
    { name: QUEUE_NAMES.NOTIFICATIONS, instance: notificationQueue },
    { name: QUEUE_NAMES.ANALYTICS_SYNC, instance: analyticsQueue },
  ];

  return Promise.all(
    queues.map(async ({ name, instance }) => {
      if (!instance) {
        return {
          name,
          counts: { waiting: 0, active: 0, delayed: 0, completed: 0, failed: 0, paused: 0 },
        };
      }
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
  const closers = [publishQueue, notificationQueue, analyticsQueue]
    .filter((q): q is NonNullable<typeof q> => Boolean(q))
    .map((q) => q.close());
  await Promise.all(closers);
}
