import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { authRateLimiter } from '../../middleware/rateLimit.middleware';
import * as controller from './auth.controller';
import * as schema from './auth.schema';

const router = Router();

router.post('/register', authRateLimiter, validate(schema.registerSchema), controller.register);
router.post('/login', authRateLimiter, validate(schema.loginSchema), controller.login);
router.post('/refresh', authRateLimiter, validate(schema.refreshSchema), controller.refresh);
router.post(
  '/forgot-password',
  authRateLimiter,
  validate(schema.forgotPasswordSchema),
  controller.forgotPassword
);
router.post(
  '/reset-password',
  authRateLimiter,
  validate(schema.resetPasswordSchema),
  controller.resetPassword
);

router.use(authenticate);
router.post('/logout', validate(schema.logoutSchema), controller.logout);
router.get('/me', controller.me);
router.patch('/me', validate(schema.updateProfileSchema), controller.updateMe);
router.post('/change-password', validate(schema.changePasswordSchema), controller.changePassword);

export const authRoutes = router;
