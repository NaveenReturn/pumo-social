import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
<<<<<<< HEAD
import { mediaUpload } from '../../middleware/upload.middleware';
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import * as controller from './posts.controller';
import * as schema from './posts.schema';

const router = Router();
router.use(authenticate);

router.get('/', requirePermissions('posts:read'), controller.list);
router.post('/', requirePermissions('posts:create'), validate(schema.createPostSchema), controller.create);
<<<<<<< HEAD
router.post(
  '/meta-upload',
  requirePermissions('posts:publish'),
  mediaUpload.single('file'),
  controller.metaUpload
);
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
router.get('/:postId', requirePermissions('posts:read'), controller.getById);
router.patch('/:postId', requirePermissions('posts:create'), validate(schema.updatePostSchema), controller.update);
router.delete('/:postId', requirePermissions('posts:delete'), controller.remove);

<<<<<<< HEAD
// [Redis/Schedule temporarily disabled for direct Facebook publishing]
// router.post(
//   '/:postId/schedule',
//   requirePermissions('posts:schedule'),
//   validate(schema.schedulePostSchema),
//   controller.schedule
// );
router.post('/:postId/publish-now', requirePermissions('posts:publish'), controller.publishNow);
// router.patch(
//   '/:postId/reschedule',
//   requirePermissions('posts:schedule'),
//   validate(schema.reschedulePostSchema),
//   controller.reschedule
// );
// router.post('/:postId/cancel', requirePermissions('posts:schedule'), controller.cancel);
=======
router.post(
  '/:postId/schedule',
  requirePermissions('posts:schedule'),
  validate(schema.schedulePostSchema),
  controller.schedule
);
router.post('/:postId/publish-now', requirePermissions('posts:publish'), controller.publishNow);
router.patch(
  '/:postId/reschedule',
  requirePermissions('posts:schedule'),
  validate(schema.reschedulePostSchema),
  controller.reschedule
);
router.post('/:postId/cancel', requirePermissions('posts:schedule'), controller.cancel);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
router.post('/:postId/retry-failed', requirePermissions('posts:publish'), controller.retryFailed);
router.get('/:postId/logs', requirePermissions('posts:read'), controller.logs);

export const postsRoutes = router;
