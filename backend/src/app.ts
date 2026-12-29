import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { env } from './config/env';
import { logger } from './config/logger';
import { apiRateLimiter } from './middleware/rateLimit.middleware';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { apiRouter } from './routes';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Strict CORS allowlist
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.CORS_ORIGIN_LIST.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} is not allowed by CORS policy`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

<<<<<<< HEAD
  // Concise HTTP logging (avoids dumping full request/response headers)
=======
  // Structured HTTP logging
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  app.use(
    pinoHttp({
      logger,
      autoLogging: {
        ignore: (req) => req.url === '/api/v1/health',
      },
<<<<<<< HEAD
      customLogLevel: (_req, res, err) => {
        if (err || res.statusCode >= 500) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
      },
      serializers: {
        req: (req) => ({ method: req.method, url: req.url }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    })
  );

  // Body parsing
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  // Local media static serving when STORAGE_PROVIDER=local
  if (env.STORAGE_PROVIDER === 'local') {
    app.use('/uploads', express.static(path.resolve(process.cwd(), env.LOCAL_UPLOAD_DIR)));
  }

  // Global rate limiting for API routes
  app.use('/api', apiRateLimiter);

  // Versioned REST API
  app.use('/api/v1', apiRouter);

  // Root info endpoint
  app.get('/', (_req, res) => {
    res.json({
      service: 'Agency Social Media Automation API',
      version: '1.0.0',
      apiBase: '/api/v1',
      health: '/api/v1/health',
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
