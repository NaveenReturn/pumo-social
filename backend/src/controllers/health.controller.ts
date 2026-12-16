import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { redisClient } from '../config/redis';

export async function healthCheck(_req: Request, res: Response): Promise<void> {
  const checks: Record<string, { ok: boolean; error?: string }> = {
    mysql: { ok: false },
    redis: { ok: false },
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.mysql.ok = true;
  } catch (err) {
    checks.mysql.error = err instanceof Error ? err.message : 'MySQL unreachable';
  }

  try {
    const pong = await redisClient.ping();
    checks.redis.ok = pong === 'PONG';
  } catch (err) {
    checks.redis.error = err instanceof Error ? err.message : 'Redis unreachable';
  }

  const healthy = checks.mysql.ok && checks.redis.ok;
  res.status(healthy ? 200 : 503).json({
    success: healthy,
    status: healthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    services: checks,
  });
}
