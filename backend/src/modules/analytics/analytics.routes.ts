import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceClientScope } from '../../middleware/clientScope.middleware';
import * as controller from './analytics.controller';

const router = Router();
router.use(authenticate);

router.get(
  '/clients/:clientId',
  requirePermissions('analytics:read'),
  enforceClientScope('params', 'clientId'),
  controller.getClientAnalytics
);
router.post(
  '/clients/:clientId/sync',
  requirePermissions('analytics:sync'),
  enforceClientScope('params', 'clientId'),
  controller.triggerSync
);
router.get(
  '/clients/:clientId/export/csv',
  requirePermissions('analytics:read'),
  enforceClientScope('params', 'clientId'),
  controller.exportCsv
);
router.get(
  '/clients/:clientId/export/pdf',
  requirePermissions('analytics:read'),
  enforceClientScope('params', 'clientId'),
  controller.exportPdf
);

export const analyticsRoutes = router;
