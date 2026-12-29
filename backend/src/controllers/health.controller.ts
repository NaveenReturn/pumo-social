import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
<<<<<<< HEAD
import { isRedisEnabled, redisClient } from '../config/redis';

export async function healthCheck(_req: Request, res: Response): Promise<void> {
  const checks: {
    mysql: { ok: boolean; error?: string };
    redis: { ok: boolean; enabled: boolean; status?: string; error?: string };
  } = {
    mysql: { ok: false },
    redis: { ok: false, enabled: isRedisEnabled },
=======
import { redisClient } from '../config/redis';

export async function healthCheck(_req: Request, res: Response): Promise<void> {
  const checks: Record<string, { ok: boolean; error?: string }> = {
    mysql: { ok: false },
    redis: { ok: false },
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.mysql.ok = true;
  } catch (err) {
    checks.mysql.error = err instanceof Error ? err.message : 'MySQL unreachable';
  }

<<<<<<< HEAD
  if (!isRedisEnabled || !redisClient) {
    checks.redis.status = 'disabled';
  } else {
    try {
      const pong = await Promise.race([
        redisClient.ping(),
        new Promise<string>((_, reject) =>
          setTimeout(() => reject(new Error('Redis ping timeout')), 1500)
        ),
      ]);
      checks.redis.ok = pong === 'PONG';
      checks.redis.status = checks.redis.ok ? 'connected' : 'unreachable';
    } catch (err) {
      checks.redis.status = 'offline';
      checks.redis.error = err instanceof Error ? err.message : 'Redis unreachable';
    }
  }

  const healthy = isRedisEnabled ? checks.mysql.ok && checks.redis.ok : checks.mysql.ok;
=======
  try {
    const pong = await redisClient.ping();
    checks.redis.ok = pong === 'PONG';
  } catch (err) {
    checks.redis.error = err instanceof Error ? err.message : 'Redis unreachable';
  }

  const healthy = checks.mysql.ok && checks.redis.ok;
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  res.status(healthy ? 200 : 503).json({
    success: healthy,
    status: healthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    services: checks,
  });
}
