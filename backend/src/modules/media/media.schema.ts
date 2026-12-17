import { z } from 'zod';

export const createFolderSchema = {
  body: z.object({
    clientId: z.string().min(1),
    parentId: z.string().min(1).nullable().optional(),
    name: z.string().min(1).max(120),
  }),
};

export const renameFolderSchema = {
  body: z.object({
    name: z.string().min(1).max(120),
  }),
};

export const updateMediaAssetSchema = {
  body: z.object({
    displayName: z.string().min(1).max(255).optional(),
    folderId: z.string().min(1).nullable().optional(),
    tags: z.array(z.string().max(50)).max(25).optional(),
  }),
};
