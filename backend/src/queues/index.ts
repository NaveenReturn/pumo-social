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
    { name: publishQueue.name, instance: publishQueue },
    { name: notificationQueue.name, instance: notificationQueue },
    { name: analyticsQueue.name, instance: analyticsQueue },
  ];

  return Promise.all(
    queues.map(async ({ name, instance }) => {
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
  await Promise.all([publishQueue.close(), notificationQueue.close(), analyticsQueue.close()]);
}
