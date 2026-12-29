import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  APP_URL: z.string().url().default('http://localhost:5000'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  CORS_ORIGINS: z.string().default('http://localhost:5173,http://localhost:3000'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DEFAULT_TIMEZONE: z.string().default('UTC'),

<<<<<<< HEAD
  DATABASE_URL: z.string().optional().default(''),
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.preprocess(
    (v) => (v === '' || v === undefined ? undefined : v),
    z.coerce.number().int().positive().default(3306)
  ),
  DB_USER: z.string().default('root'),
  DB_PASSWORD: z.string().default(''),
  DB_NAME: z.string().default('social_automation'),

  REDIS_ENABLED: z
    .string()
    .transform((v) => v === 'true')
    .default('true'),
=======
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  REDIS_HOST: z.string().default('127.0.0.1'),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().optional().default(''),
  REDIS_DB: z.coerce.number().int().min(0).default(0),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  TOKEN_ENCRYPTION_KEY: z
    .string()
    .regex(/^[0-9a-fA-F]{64}$/, 'TOKEN_ENCRYPTION_KEY must be a 64-character hex string (32 bytes)'),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),

  STORAGE_PROVIDER: z.enum(['s3', 'local']).default('local'),
  LOCAL_UPLOAD_DIR: z.string().default('uploads'),
  S3_BUCKET: z.string().optional().default(''),
  S3_REGION: z.string().optional().default('us-east-1'),
  S3_ENDPOINT: z.string().optional().default(''),
  S3_ACCESS_KEY_ID: z.string().optional().default(''),
  S3_SECRET_ACCESS_KEY: z.string().optional().default(''),
  S3_PUBLIC_BASE_URL: z.string().optional().default(''),
  MAX_IMAGE_SIZE_MB: z.coerce.number().positive().default(10),
  MAX_VIDEO_SIZE_MB: z.coerce.number().positive().default(200),

  META_APP_ID: z.string().optional().default(''),
  META_APP_SECRET: z.string().optional().default(''),
<<<<<<< HEAD
  META_ACCESS_TOKEN: z.string().optional().default(''),
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  META_GRAPH_API_VERSION: z.string().default('v22.0'),
  META_FACEBOOK_REDIRECT_URI: z
    .string()
    .default('http://localhost:5000/api/v1/social-accounts/oauth/facebook/callback'),
  META_INSTAGRAM_REDIRECT_URI: z
    .string()
    .default('http://localhost:5000/api/v1/social-accounts/oauth/instagram/callback'),

  LINKEDIN_CLIENT_ID: z.string().optional().default(''),
  LINKEDIN_CLIENT_SECRET: z.string().optional().default(''),
  LINKEDIN_API_VERSION: z.string().default('202511'),
  LINKEDIN_REDIRECT_URI: z
    .string()
    .default('http://localhost:5000/api/v1/social-accounts/oauth/linkedin/callback'),

  RUN_EMBEDDED_WORKERS: z
    .string()
    .transform((v) => v === 'true')
    .default('false'),
  RECONCILER_INTERVAL_MS: z.coerce.number().int().min(5000).default(60000),
  PUBLISH_WORKER_CONCURRENCY: z.coerce.number().int().min(1).max(50).default(5),
  ANALYTICS_SYNC_CRON: z.string().default('0 */6 * * *'),

  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .string()
    .transform((v) => v === 'true')
    .default('false'),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().default('Agency Social Automation <no-reply@example.com>'),

  AI_PROVIDER: z.enum(['', 'openai', 'gemini', 'openai_compatible']).default(''),
  AI_API_KEY: z.string().optional().default(''),
  AI_MODEL: z.string().optional().default(''),
  AI_BASE_URL: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

<<<<<<< HEAD
const resolvedDatabaseUrl =
  parsed.data.DATABASE_URL.trim() ||
  `mysql://${encodeURIComponent(parsed.data.DB_USER)}:${encodeURIComponent(parsed.data.DB_PASSWORD)}@${parsed.data.DB_HOST}:${parsed.data.DB_PORT}/${parsed.data.DB_NAME}`;

process.env.DATABASE_URL = resolvedDatabaseUrl;

export const env = {
  ...parsed.data,
  DATABASE_URL: resolvedDatabaseUrl,
=======
export const env = {
  ...parsed.data,
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  CORS_ORIGIN_LIST: parsed.data.CORS_ORIGINS.split(',')
    .map((o) => o.trim())
    .filter(Boolean),
};

export type EnvConfig = typeof env;
