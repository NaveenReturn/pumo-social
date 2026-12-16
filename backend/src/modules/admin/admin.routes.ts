import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as controller from './admin.controller';
import * as schema from './admin.schema';

const router = Router();
router.use(authenticate);

// Users
router.get('/users', requirePermissions('users:read'), controller.listUsers);
router.post(
  '/users',
  requirePermissions('users:manage'),
  validate(schema.createUserSchema),
  controller.createUser
);
router.patch(
  '/users/:userId',
  requirePermissions('users:manage'),
  validate(schema.updateUserSchema),
  controller.updateUser
);

// Roles & Permissions
router.get('/roles', requirePermissions('users:read'), controller.listRoles);
router.put(
  '/roles/:roleId/permissions',
  requirePermissions('users:manage'),
  validate(schema.updateRolePermissionsSchema),
  controller.updateRolePermissions
);

// Publishing Jobs & Queues Monitoring
router.get('/jobs', requirePermissions('jobs:monitor'), controller.getJobs);
router.get('/jobs/failed', requirePermissions('jobs:monitor'), controller.getFailedJobs);
router.post('/jobs/:scheduledJobId/retry', requirePermissions('jobs:monitor'), controller.retryJob);
router.post('/jobs/reconcile', requirePermissions('jobs:monitor'), controller.reconcileJobs);

// Platform Integrations
router.get('/integrations', requirePermissions('settings:manage'), controller.getIntegrations);

// Audit Logs
router.get('/audit-logs', requirePermissions('audit:read'), controller.listAuditLogs);

// Application Settings
router.get('/settings', requirePermissions('settings:manage'), controller.listSettings);
router.put(
  '/settings/:key',
  requirePermissions('settings:manage'),
  validate(schema.upsertSettingSchema),
  controller.upsertSetting
);

export const adminRoutes = router;
