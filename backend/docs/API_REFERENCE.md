# REST API Reference (`/api/v1`)

All protected endpoints require `Authorization: Bearer <accessToken>`.

## Response Envelope

Success:
```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "meta": { "page": 1, "limit": 20, "total": 100, "totalPages": 5 }
}
```

Error:
```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "details": []
}
```

---

## 1. Health
- `GET /api/v1/health` — MySQL + Redis liveness check.

## 2. Authentication (`/api/v1/auth`)
- `POST /register` — Register user (defaults to `CONTENT_CREATOR`).
- `POST /login` — Authenticate and receive `{ user, accessToken, refreshToken }`.
- `POST /refresh` — Rotate refresh token and receive fresh access/refresh tokens.
- `POST /logout` — Revoke refresh token(s).
- `POST /forgot-password` — Generate 1-hour password reset token and email reset link.
- `POST /reset-password` — Reset password using token and revoke active sessions.
- `GET /me` — Current user profile, role, permissions, and assigned clients.
- `PATCH /me` — Update profile (`firstName`, `lastName`, `timezone`, `avatarUrl`).
- `POST /change-password` — Change password while authenticated.

## 3. Clients (`/api/v1/clients`)
- `GET /` — List clients accessible to current user (`search`, `isActive`, `page`, `limit`).
- `POST /` — Create new client with unique `clientCode` (e.g. `CL-1001`).
- `GET /:clientId` — Client profile with connected accounts, team, and counts.
- `PATCH /:clientId` — Edit client details (`requiresClientApproval`, `timezone`, etc.).
- `PATCH /:clientId/deactivate` — Deactivate client.
- `PATCH /:clientId/activate` — Reactivate client.
- `GET /:clientId/team` — List assigned team members.
- `POST /:clientId/team` — Assign user (`userId`, `accessLevel`).
- `DELETE /:clientId/team/:userId` — Remove user from client.
- `GET /:clientId/publishing-history` — Paginated client publishing logs.

## 4. Social Accounts (`/api/v1/social-accounts`)
- `GET /platforms` — Official platform rules, required OAuth scopes, eligibility, and configuration status.
- `GET /` — List connected accounts (`clientId`, `platformType`, `connectionStatus`). Tokens are never returned.
- `POST /oauth/:platform/init` — Generate OAuth authorization URL (`platform`: `facebook` | `instagram` | `linkedin`). Body: `{ clientId, redirectUrl? }`.
- `GET /oauth/:platform/callback` — Official OAuth callback (validates one-time `state`, encrypts tokens, upserts Pages/IG Professional/LinkedIn Organizations).
- `POST /:accountId/refresh-token` — Refresh OAuth token where supported (e.g., LinkedIn).
- `POST /:accountId/disconnect` — Disconnect account, clear stored token, notify client stakeholders.

## 5. Media Library (`/api/v1/media`)
- `GET /folders?clientId=...` — List client media folders.
- `POST /folders` — Create folder (`clientId`, `name`, `parentId?`).
- `PATCH /folders/:folderId` — Rename folder.
- `DELETE /folders/:folderId` — Delete folder (assets move to root).
- `GET /` — List/search media assets (`clientId`, `folderId`, `mediaType`, `search`, `page`, `limit`).
- `POST /upload` — Multipart upload (`file`, `clientId`, `folderId?`, `displayName?`, `tags?`).
- `PATCH /:assetId` — Rename file, move folder, or update tags.
- `DELETE /:assetId` — Delete file from cloud storage and MySQL (blocked if used by scheduled/processing post).

## 6. Posts & Publishing (`/api/v1/posts`)
- `GET /` — List posts (`clientId`, `status`, `platformType`, `search`, `from`, `to`, `page`, `limit`).
- `POST /` — Create post with multi-account `destinations` (supporting `customCaption` & `customHashtags`), `media`, and `action` (`draft` | `submit_for_approval` | `schedule` | `publish_now`). Validates platform-specific rules before saving.
- `GET /:postId` — Full post detail including destinations, media, approvals, scheduled jobs, and logs.
- `PATCH /:postId` — Edit draft/rejected/scheduled post.
- `POST /:postId/schedule` — Schedule post (`scheduledAt`, `timezone?`) → creates MySQL `scheduled_jobs` + BullMQ jobs.
- `POST /:postId/publish-now` — Queue immediate background publishing.
- `PATCH /:postId/reschedule` — Cancel old BullMQ jobs and schedule at new `scheduledAt`.
- `POST /:postId/cancel` — Cancel scheduled jobs and mark post/destinations `CANCELLED`.
- `POST /:postId/retry-failed` — Retry failed destinations only (never duplicates published destinations).
- `GET /:postId/logs` — Per-attempt publishing logs.
- `DELETE /:postId` — Cancel pending jobs and delete post.

## 7. Content Calendar (`/api/v1/calendar`)
- `GET /` — Calendar query (`view=month|week|day`, `date`, `from`, `to`, `clientId`, `platformType`, `status`, `timezone`).

## 8. Approvals (`/api/v1/approvals`)
- `GET /` — List approval requests (`clientId`, `decision`, `page`, `limit`).
- `POST /posts/:postId/submit` — Submit draft/rejected post for internal or client approval.
- `POST /:approvalId/approve` — Approve post (`comments?`).
- `POST /:approvalId/reject` — Reject post with required `comments`.
- `GET /posts/:postId/history` — Full approval history for a post.

## 9. Notifications (`/api/v1/notifications`)
- `GET /` — Current user's notifications (`unreadOnly=true`, `page`, `limit`) + `meta.unreadCount`.
- `PATCH /:notificationId/read` — Mark single notification read.
- `POST /read-all` — Mark all notifications read.

## 10. Analytics & Reports (`/api/v1/analytics`)
- `GET /clients/:clientId` — Client summary, platform breakdown, and date-wise trend (`from`, `to`, `platformType`). Unavailable metrics are returned as `null` and listed in `unavailableSummaryFields` / `unavailableMetrics`.
- `POST /clients/:clientId/sync` — Queue BullMQ analytics synchronization (`daysBack?`).
- `GET /clients/:clientId/export/csv` — Download CSV report (marks unavailable metrics as `Unavailable`).
- `GET /clients/:clientId/export/pdf` — Download PDF report with Data Availability Notice.

## 11. Dashboard (`/api/v1/dashboard`)
- `GET /summary` — Cards (clients, connected accounts, scheduled/published/failed/draft/pending approval posts), platform-wise publishing statistics, upcoming posts, and recent activities (`clientId?`).

## 12. AI Content Assistant (`/api/v1/ai`)
- `GET /status` — Returns whether server-side AI provider is configured (never exposes API keys).
- `POST /captions` — Generate platform-tailored caption.
- `POST /hashtags` — Suggest hashtags for a caption/platform.
- `POST /rewrite` — Rewrite caption in a target tone.
- `POST /ideas` — Generate post ideas for a brand/industry.
- `POST /calendar-suggestions` — Suggest multi-day content calendar.

## 13. Admin Panel (`/api/v1/admin`)
- `GET /users`, `POST /users`, `PATCH /users/:userId` — Manage users and roles.
- `GET /roles`, `PUT /roles/:roleId/permissions` — Manage RBAC permissions.
- `GET /jobs`, `GET /jobs/failed`, `POST /jobs/:scheduledJobId/retry`, `POST /jobs/reconcile` — Monitor & manage BullMQ/MySQL publishing jobs.
- `GET /integrations` — Inspect Meta & LinkedIn configuration, API versions, and account connection counts.
- `GET /audit-logs` — Filterable audit trail (`clientId`, `userId`, `action`, `resourceType`).
- `GET /settings`, `PUT /settings/:key` — Manage application settings.
