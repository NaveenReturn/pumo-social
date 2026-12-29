import 'dotenv/config';
import { Worker } from 'bullmq';
import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { disconnectPrisma } from './config/prisma';
<<<<<<< HEAD
import { closeRedis, isRedisEnabled } from './config/redis';
=======
import { closeRedis } from './config/redis';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { closeAllQueues, startJobReconciler, stopJobReconciler } from './queues';
import { startAllWorkers } from './workers';

async function bootstrap() {
  const app = createApp();
  let embeddedWorkers: Worker[] = [];

<<<<<<< HEAD
  if (env.RUN_EMBEDDED_WORKERS && isRedisEnabled) {
    logger.info('RUN_EMBEDDED_WORKERS=true -> starting BullMQ workers inside API process');
    embeddedWorkers = startAllWorkers();
  } else if (env.RUN_EMBEDDED_WORKERS && !isRedisEnabled) {
    logger.warn('RUN_EMBEDDED_WORKERS=true ignored because REDIS_ENABLED=false');
=======
  if (env.RUN_EMBEDDED_WORKERS) {
    logger.info('RUN_EMBEDDED_WORKERS=true -> starting BullMQ workers inside API process');
    embeddedWorkers = startAllWorkers();
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  } else {
    // Still run lightweight MySQL -> BullMQ reconciler on API boot so scheduled jobs are recovered
    startJobReconciler();
  }

  const server = app.listen(env.PORT, () => {
    logger.info(
      {
        port: env.PORT,
        env: env.NODE_ENV,
        storageProvider: env.STORAGE_PROVIDER,
        embeddedWorkers: env.RUN_EMBEDDED_WORKERS,
      },
      `Agency Social Media Automation API listening on port ${env.PORT}`
    );
  });

  const gracefulShutdown = async (signal: string) => {
    logger.info({ signal }, 'Received shutdown signal, closing services...');
    stopJobReconciler();

    server.close(async () => {
      try {
        if (embeddedWorkers.length > 0) {
          await Promise.all(embeddedWorkers.map((w) => w.close()));
        }
        await closeAllQueues();
        await closeRedis();
        await disconnectPrisma();
        logger.info('Graceful shutdown complete');
        process.exit(0);
      } catch (err) {
        logger.error({ err }, 'Error during shutdown');
        process.exit(1);
      }
    });
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  logger.fatal({ err }, 'Fatal error starting server');
  process.exit(1);
});
