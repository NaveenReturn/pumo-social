import { z } from 'zod';

export const initOAuthSchema = {
  body: z.object({
    clientId: z.string().min(1),
    redirectUrl: z.string().url().optional(),
  }),
};
<<<<<<< HEAD

export const syncMetaEnvTokenSchema = {
  body: z.object({
    clientId: z.string().min(1),
  }),
};
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
