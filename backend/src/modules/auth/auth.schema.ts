import { z } from 'zod';
import { RoleCode } from '@prisma/client';

export const registerSchema = {
  body: z.object({
    email: z.string().email().max(191),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    timezone: z.string().max(64).optional().default('UTC'),
    roleCode: z.nativeEnum(RoleCode).optional(),
  }),
};

export const loginSchema = {
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
};

export const refreshSchema = {
  body: z.object({
    refreshToken: z.string().min(10),
  }),
};

export const logoutSchema = {
  body: z.object({
    refreshToken: z.string().min(10).optional(),
  }),
};

export const forgotPasswordSchema = {
  body: z.object({
    email: z.string().email(),
  }),
};

export const resetPasswordSchema = {
  body: z.object({
    token: z.string().min(16),
    newPassword: z.string().min(8).max(128),
  }),
};

export const updateProfileSchema = {
  body: z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    timezone: z.string().min(1).max(64).optional(),
    avatarUrl: z.string().url().max(500).nullable().optional(),
  }),
};

export const changePasswordSchema = {
  body: z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8).max(128),
  }),
};
