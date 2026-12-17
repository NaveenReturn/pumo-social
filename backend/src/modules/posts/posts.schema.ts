import { z } from 'zod';

const destinationInputSchema = z.object({
  socialAccountId: z.string().min(1),
  customCaption: z.string().max(63206).nullable().optional(),
  customHashtags: z.array(z.string().max(100)).max(30).nullable().optional(),
});

const mediaItemInputSchema = z.object({
  mediaAssetId: z.string().min(1),
  sortOrder: z.number().int().min(0).optional().default(0),
  altText: z.string().max(500).nullable().optional(),
});

export const createPostSchema = {
  body: z.object({
    clientId: z.string().min(1),
    title: z.string().max(200).optional(),
    baseCaption: z.string().max(63206).default(''),
    hashtags: z.array(z.string().max(100)).max(30).optional().default([]),
    linkUrl: z.string().url().max(1000).nullable().optional().or(z.literal('')),
    timezone: z.string().max(64).optional(),
    scheduledAt: z.string().datetime().nullable().optional(),
    action: z
      .enum(['draft', 'submit_for_approval', 'schedule', 'publish_now'])
      .default('draft'),
    media: z.array(mediaItemInputSchema).max(10).optional().default([]),
    destinations: z.array(destinationInputSchema).min(1, 'Select at least one social account'),
  }),
};

export const updatePostSchema = {
  body: z.object({
    title: z.string().max(200).nullable().optional(),
    baseCaption: z.string().max(63206).optional(),
    hashtags: z.array(z.string().max(100)).max(30).optional(),
    linkUrl: z.string().url().max(1000).nullable().optional().or(z.literal('')),
    timezone: z.string().max(64).optional(),
    scheduledAt: z.string().datetime().nullable().optional(),
    media: z.array(mediaItemInputSchema).max(10).optional(),
    destinations: z.array(destinationInputSchema).min(1).optional(),
  }),
};

export const schedulePostSchema = {
  body: z.object({
    scheduledAt: z.string().datetime(),
    timezone: z.string().max(64).optional(),
  }),
};

export const reschedulePostSchema = {
  body: z.object({
    scheduledAt: z.string().datetime(),
    timezone: z.string().max(64).optional(),
  }),
};
