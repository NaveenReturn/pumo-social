import IORedis, { RedisOptions } from 'ioredis';
import { env } from './env';
import { logger } from './logger';

export const isRedisEnabled = env.REDIS_ENABLED;

export function getRedisConnectionOptions(): RedisOptions {
  return {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD || undefined,
    db: env.REDIS_DB,
    maxRetriesPerRequest: null, // Required by BullMQ
    enableReadyCheck: true,
    retryStrategy(times: number) {
      const delay = Math.min(times * 200, 5000);
      return delay;
    },
  };
}

export const redisClient: IORedis | null = isRedisEnabled
  ? new IORedis(getRedisConnectionOptions())
  : null;

if (redisClient) {
  redisClient.on('connect', () => {
    logger.info({ host: env.REDIS_HOST, port: env.REDIS_PORT }, 'Redis connected');
  });

  redisClient.on('error', (err) => {
    logger.error({ err }, 'Redis connection error');
  });
} else {
  logger.warn('REDIS_ENABLED=false -> running without Redis/BullMQ connections');
}

export function createBullMQConnection(): IORedis {
  return new IORedis(getRedisConnectionOptions());
}

export async function closeRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
  }
}
