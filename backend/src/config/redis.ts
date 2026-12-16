import IORedis, { RedisOptions } from 'ioredis';
import { env } from './env';
import { logger } from './logger';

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

export const redisClient = new IORedis(getRedisConnectionOptions());

redisClient.on('connect', () => {
  logger.info({ host: env.REDIS_HOST, port: env.REDIS_PORT }, 'Redis connected');
});

redisClient.on('error', (err) => {
  logger.error({ err }, 'Redis connection error');
});

export function createBullMQConnection(): IORedis {
  return new IORedis(getRedisConnectionOptions());
}

export async function closeRedis(): Promise<void> {
  await redisClient.quit();
}
