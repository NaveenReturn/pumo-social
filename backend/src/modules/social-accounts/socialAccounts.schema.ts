import { z } from 'zod';

export const initOAuthSchema = {
  body: z.object({
    clientId: z.string().min(1),
    redirectUrl: z.string().url().optional(),
  }),
};

export const syncMetaEnvTokenSchema = {
  body: z.object({
    clientId: z.string().min(1),
  }),
};
