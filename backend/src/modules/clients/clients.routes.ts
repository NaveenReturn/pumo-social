import { Router } from 'express';
<<<<<<< HEAD
import { RoleCode } from '@prisma/client';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions, requireRoles } from '../../middleware/rbac.middleware';
=======
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { enforceClientScope } from '../../middleware/clientScope.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as controller from './clients.controller';
import * as schema from './clients.schema';

const router = Router();
router.use(authenticate);

router.get('/', requirePermissions('clients:read'), controller.list);
<<<<<<< HEAD
router.post('/', requireRoles(RoleCode.SUPER_ADMIN), validate(schema.createClientSchema), controller.create);
=======
router.post('/', requirePermissions('clients:write'), validate(schema.createClientSchema), controller.create);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

router.get(
  '/:clientId',
  requirePermissions('clients:read'),
  enforceClientScope('params', 'clientId'),
  controller.getById
);
router.patch(
  '/:clientId',
<<<<<<< HEAD
  requireRoles(RoleCode.SUPER_ADMIN),
=======
  requirePermissions('clients:write'),
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  enforceClientScope('params', 'clientId'),
  validate(schema.updateClientSchema),
  controller.update
);
router.patch(
  '/:clientId/deactivate',
<<<<<<< HEAD
  requireRoles(RoleCode.SUPER_ADMIN),
=======
  requirePermissions('clients:write'),
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  enforceClientScope('params', 'clientId'),
  controller.deactivate
);
router.patch(
  '/:clientId/activate',
<<<<<<< HEAD
  requireRoles(RoleCode.SUPER_ADMIN),
=======
  requirePermissions('clients:write'),
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
