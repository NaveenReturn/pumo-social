export const QUEUE_NAMES = {
  POST_PUBLISHING: 'post-publishing',
  NOTIFICATIONS: 'notifications',
  ANALYTICS_SYNC: 'analytics-sync',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];
