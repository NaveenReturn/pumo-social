import { Router } from 'express';
import { healthCheck } from '../controllers/health.controller';
import { authRoutes } from '../modules/auth/auth.routes';
import { clientsRoutes } from '../modules/clients/clients.routes';
import { socialAccountsRoutes } from '../modules/social-accounts/socialAccounts.routes';
import { mediaRoutes } from '../modules/media/media.routes';
import { postsRoutes } from '../modules/posts/posts.routes';
import { calendarRoutes } from '../modules/calendar/calendar.routes';
import { approvalsRoutes } from '../modules/approvals/approvals.routes';
import { notificationsRoutes } from '../modules/notifications/notifications.routes';
import { analyticsRoutes } from '../modules/analytics/analytics.routes';
import { dashboardRoutes } from '../modules/dashboard/dashboard.routes';
import { adminRoutes } from '../modules/admin/admin.routes';
import { aiRoutes } from '../modules/ai/ai.routes';

const router = Router();

router.get('/health', healthCheck);

router.use('/auth', authRoutes);
router.use('/clients', clientsRoutes);
<<<<<<< HEAD
router.use('/branches', clientsRoutes);
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
router.use('/social-accounts', socialAccountsRoutes);
router.use('/media', mediaRoutes);
router.use('/posts', postsRoutes);
router.use('/calendar', calendarRoutes);
router.use('/approvals', approvalsRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/admin', adminRoutes);
router.use('/ai', aiRoutes);

export const apiRouter = router;
