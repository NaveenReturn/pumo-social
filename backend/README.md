# Agency Social Media Automation — Backend API & Workers

Production-grade Node.js, Express, TypeScript, MySQL (Prisma ORM), Redis, and BullMQ backend for managing agency clients, OAuth social accounts (Facebook Pages, Instagram Professional, LinkedIn Pages), media library, post composition, approvals, automated background publishing, notifications, analytics, and admin controls.

## Architecture Overview

- **HTTP API (`src/server.ts`, `src/app.ts`)**: Versioned REST API under `/api/v1` with JWT access/refresh auth, RBAC permissions, strict client-level data isolation, Zod validation, Helmet, CORS allowlist, rate limiting, and audit logging.
- **Database (`prisma/schema.prisma`)**: Normalized MySQL relational schema with 21 models (`agencies`, `roles`, `permissions`, `role_permissions`, `users`, `refresh_tokens`, `password_reset_tokens`, `clients`, `client_users`, `social_platforms`, `social_accounts`, `oauth_states`, `media_folders`, `media_assets`, `posts`, `post_media`, `post_destinations`, `scheduled_jobs`, `publishing_logs`, `approvals`, `notifications`, `analytics`, `audit_logs`, `app_settings`).
- **Permanent Source of Truth**: MySQL (`scheduled_jobs`, `post_destinations`, `posts`) is the permanent source of truth. Redis/BullMQ handles delayed execution, retries with exponential backoff, rate-limit backoff, notifications, and analytics sync.
- **Restart Recovery (`src/queues/reconciler.ts`)**: Periodic MySQL → BullMQ reconciliation recovers any scheduled jobs missing from Redis after crashes or restarts, recovers stale `PROCESSING` jobs, dispatches upcoming-post reminders, and flags expiring OAuth tokens.
- **Standalone Workers (`src/workers/index.ts`)**: Independent process running `post-publishing`, `notifications`, and `analytics-sync` BullMQ workers outside the browser and HTTP request lifecycle.
- **Security**: AES-256-GCM encryption at rest for OAuth access/refresh tokens, SHA-256 hashed refresh/reset tokens, one-time cryptographic OAuth `state` verification, bcrypt password hashing, never storing social media passwords.

## Quick Start

### 1. Start MySQL 8 and Redis 7 (Docker)

```bash
cd d:\auto-post\backend
docker compose up -d
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Update `.env` with strong secrets (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, 64-hex-char `TOKEN_ENCRYPTION_KEY`), cloud storage credentials (`STORAGE_PROVIDER=s3` for AWS S3 / Cloudflare R2 / MinIO in production), and official Meta / LinkedIn OAuth credentials.

### 3. Run Prisma Migrations & Seed

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
```

Default seeded Super Admin credentials (configured via `.env`):
- Email: `admin@agency.local`
- Password: `ChangeMe123!`

<<<<<<< HEAD
### Branch locations

Branch records store optional `city` and `country` values. The seven supplied Pumo Technovation branches default to their known Chennai/Coimbatore locations; other branches should be assigned their actual locations when created or edited.

Fresh databases include these fields when the initial migration is generated from `prisma/schema.prisma`. For an existing database whose `clients` table predates these fields, add the nullable columns once before deploying the updated API:

```sql
ALTER TABLE clients
  ADD COLUMN city VARCHAR(100) NULL,
  ADD COLUMN country VARCHAR(100) NULL;
```

=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
### 4. Run API Server and Background Workers

Terminal 1 (API Server):
```bash
npm run dev
```

Terminal 2 (Standalone BullMQ Workers):
```bash
npm run dev:worker
```

*(For single-process local development only, you may set `RUN_EMBEDDED_WORKERS=true` in `.env`.)*

### 5. Health Check

`GET http://localhost:5000/api/v1/health` verifies live MySQL and Redis connectivity.

## Additional Documentation

- [API_REFERENCE.md](./docs/API_REFERENCE.md) — Complete REST endpoint catalog for frontend integration.
- [PLATFORM_API_COMPLIANCE.md](./docs/PLATFORM_API_COMPLIANCE.md) — Official Facebook Pages, Instagram Professional, and LinkedIn Pages API permissions, account eligibility, app review, media constraints, and rate-limit rules.
