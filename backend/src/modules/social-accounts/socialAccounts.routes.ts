import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as controller from './socialAccounts.controller';
import * as schema from './socialAccounts.schema';

const router = Router();

// Public OAuth callback endpoint validated strictly via one-time cryptographic OAuthState
router.get('/oauth/:platform/callback', controller.oauthCallback);

router.use(authenticate);

router.get('/platforms', requirePermissions('social_accounts:read'), controller.getPlatforms);
router.get('/', requirePermissions('social_accounts:read'), controller.list);
router.post(
<<<<<<< HEAD
  '/meta/sync-env-token',
  requirePermissions('social_accounts:manage'),
  validate(schema.syncMetaEnvTokenSchema),
  controller.syncMetaEnvToken
);
router.post(
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  '/oauth/:platform/init',
  requirePermissions('social_accounts:manage'),
  validate(schema.initOAuthSchema),
  controller.initOAuth
);
router.post(
  '/:accountId/refresh-token',
  requirePermissions('social_accounts:manage'),
  controller.refreshToken
);
router.post(
  '/:accountId/disconnect',
  requirePermissions('social_accounts:manage'),
  controller.disconnect
);

export const socialAccountsRoutes = router;
