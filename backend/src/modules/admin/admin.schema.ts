import { z } from 'zod';
import { RoleCode } from '@prisma/client';

export const createUserSchema = {
  body: z.object({
    email: z.string().email().max(191),
    password: z.string().min(8).max(128),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    roleCode: z.nativeEnum(RoleCode),
    timezone: z.string().max(64).optional().default('UTC'),
  }),
};

export const updateUserSchema = {
  body: z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    roleCode: z.nativeEnum(RoleCode).optional(),
    timezone: z.string().max(64).optional(),
    isActive: z.boolean().optional(),
  }),
};

export const updateRolePermissionsSchema = {
  body: z.object({
    permissionCodes: z.array(z.string().min(1)),
  }),
};

export const upsertSettingSchema = {
  body: z.object({
    value: z.unknown(),
    category: z.string().max(64).optional().default('general'),
    description: z.string().max(255).optional(),
  }),
};
