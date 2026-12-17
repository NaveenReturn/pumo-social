import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as controller from './approvals.controller';
import * as schema from './approvals.schema';

const router = Router();
router.use(authenticate);

router.get('/', requirePermissions('posts:read'), controller.list);
router.post('/posts/:postId/submit', requirePermissions('approvals:request'), controller.submit);
router.get('/posts/:postId/history', requirePermissions('posts:read'), controller.history);
router.post(
  '/:approvalId/approve',
  requirePermissions('approvals:review'),
  validate(schema.reviewApprovalSchema),
  controller.approve
);
router.post(
  '/:approvalId/reject',
  requirePermissions('approvals:review'),
  validate(schema.rejectApprovalSchema),
  controller.reject
);

export const approvalsRoutes = router;
