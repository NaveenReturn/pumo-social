import { Request, Response, NextFunction, Router } from 'express';
import { PlatformType } from '@prisma/client';
import { z } from 'zod';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { aiRateLimiter } from '../../middleware/rateLimit.middleware';
import { aiService } from '../../services/ai/ai.service';
import { sendSuccess } from '../../utils/response';

const router = Router();
router.use(authenticate);
router.use(requirePermissions('ai:use'));

router.get('/status', (_req: Request, res: Response) => {
  sendSuccess(res, aiService.getStatus());
});

router.post(
  '/captions',
  aiRateLimiter,
  validate({
    body: z.object({
      topic: z.string().min(3).max(1000),
      platform: z.nativeEnum(PlatformType),
      tone: z.string().min(2).max(60).default('professional'),
      brandVoice: z.string().max(300).optional(),
      callToAction: z.string().max(200).optional(),
      includeHashtags: z.boolean().optional().default(true),
    }),
  }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await aiService.generateCaption(req.body);
      sendSuccess(res, result, 'Caption generated');
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/hashtags',
  aiRateLimiter,
  validate({
    body: z.object({
      caption: z.string().min(3).max(5000),
      platform: z.nativeEnum(PlatformType),
      count: z.number().int().min(1).max(30).default(10),
    }),
  }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await aiService.suggestHashtags(req.body);
      sendSuccess(res, result, 'Hashtags generated');
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/rewrite',
  aiRateLimiter,
  validate({
    body: z.object({
      caption: z.string().min(3).max(5000),
      tone: z.string().min(2).max(60),
      platform: z.nativeEnum(PlatformType).optional(),
      instructions: z.string().max(500).optional(),
    }),
  }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await aiService.rewriteCaption(req.body);
      sendSuccess(res, result, 'Caption rewritten');
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/ideas',
  aiRateLimiter,
  validate({
    body: z.object({
      brandName: z.string().min(1).max(150),
      industry: z.string().min(2).max(150),
      goal: z.string().min(2).max(300),
      platforms: z.array(z.nativeEnum(PlatformType)).min(1),
      count: z.number().int().min(1).max(20).default(5),
    }),
  }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await aiService.generatePostIdeas(req.body);
      sendSuccess(res, result, 'Post ideas generated');
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/calendar-suggestions',
  aiRateLimiter,
  validate({
    body: z.object({
      brandName: z.string().min(1).max(150),
      industry: z.string().min(2).max(150),
      platforms: z.array(z.nativeEnum(PlatformType)).min(1),
      days: z.number().int().min(3).max(31).default(7),
      goal: z.string().max(300).optional(),
    }),
  }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await aiService.suggestContentCalendar(req.body);
      sendSuccess(res, result, 'Content calendar suggested');
    } catch (err) {
      next(err);
    }
  }
);

export const aiRoutes = router;
