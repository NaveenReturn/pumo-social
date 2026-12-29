import IORedis, { RedisOptions } from 'ioredis';
import { env } from './env';
import { logger } from './logger';

<<<<<<< HEAD
export const isRedisEnabled = env.REDIS_ENABLED;

=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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

<<<<<<< HEAD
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
=======
export const redisClient = new IORedis(getRedisConnectionOptions());

redisClient.on('connect', () => {
  logger.info({ host: env.REDIS_HOST, port: env.REDIS_PORT }, 'Redis connected');
});

redisClient.on('error', (err) => {
  logger.error({ err }, 'Redis connection error');
});
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

export function createBullMQConnection(): IORedis {
  return new IORedis(getRedisConnectionOptions());
}

export async function closeRedis(): Promise<void> {
<<<<<<< HEAD
  if (redisClient) {
    await redisClient.quit();
  }
=======
  await redisClient.quit();
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
}
