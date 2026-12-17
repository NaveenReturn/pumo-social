import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { mediaUpload } from '../../middleware/upload.middleware';
import * as controller from './media.controller';
import * as schema from './media.schema';

const router = Router();
router.use(authenticate);

router.get('/folders', requirePermissions('media:read'), controller.listFolders);
router.post(
  '/folders',
  requirePermissions('media:write'),
  validate(schema.createFolderSchema),
  controller.createFolder
);
router.patch(
  '/folders/:folderId',
  requirePermissions('media:write'),
  validate(schema.renameFolderSchema),
  controller.renameFolder
);
router.delete('/folders/:folderId', requirePermissions('media:delete'), controller.deleteFolder);

router.get('/', requirePermissions('media:read'), controller.listAssets);
router.post(
  '/upload',
  requirePermissions('media:write'),
  mediaUpload.single('file'),
  controller.uploadAsset
);
router.patch(
  '/:assetId',
  requirePermissions('media:write'),
  validate(schema.updateMediaAssetSchema),
  controller.updateAsset
);
router.delete('/:assetId', requirePermissions('media:delete'), controller.deleteAsset);

export const mediaRoutes = router;
