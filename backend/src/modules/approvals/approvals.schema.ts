import { z } from 'zod';

export const reviewApprovalSchema = {
  body: z.object({
    comments: z.string().max(2000).optional(),
  }),
};

export const rejectApprovalSchema = {
  body: z.object({
    comments: z.string().min(3, 'Please provide rejection feedback').max(2000),
  }),
};
