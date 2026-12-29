import { Router } from 'express';
import { RoleCode } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions, requireRoles } from '../../middleware/rbac.middleware';
import { enforceClientScope } from '../../middleware/clientScope.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as controller from './clients.controller';
import * as schema from './clients.schema';

const router = Router();
router.use(authenticate);

router.get('/', requirePermissions('clients:read'), controller.list);
router.post('/', requireRoles(RoleCode.SUPER_ADMIN), validate(schema.createClientSchema), controller.create);

router.get(
  '/:clientId',
  requirePermissions('clients:read'),
  enforceClientScope('params', 'clientId'),
  controller.getById
);
router.patch(
  '/:clientId',
  requireRoles(RoleCode.SUPER_ADMIN),
  enforceClientScope('params', 'clientId'),
  validate(schema.updateClientSchema),
  controller.update
);
router.patch(
  '/:clientId/deactivate',
  requireRoles(RoleCode.SUPER_ADMIN),
  enforceClientScope('params', 'clientId'),
  controller.deactivate
);
router.patch(
  '/:clientId/activate',
  requireRoles(RoleCode.SUPER_ADMIN),
  enforceClientScope('params', 'clientId'),
  controller.activate
);

router.get(
  '/:clientId/team',
  requirePermissions('clients:read'),
  enforceClientScope('params', 'clientId'),
  controller.listTeam
);
router.post(
  '/:clientId/team',
  requirePermissions('clients:assign'),
  enforceClientScope('params', 'clientId'),
  validate(schema.assignTeamMemberSchema),
  controller.assignTeam
);
router.delete(
  '/:clientId/team/:userId',
  requirePermissions('clients:assign'),
  enforceClientScope('params', 'clientId'),
  controller.removeTeam
);

router.get(
  '/:clientId/publishing-history',
  requirePermissions('posts:read'),
  enforceClientScope('params', 'clientId'),
  controller.publishingHistory
);

export const clientsRoutes = router;
