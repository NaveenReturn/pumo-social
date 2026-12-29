import { z } from 'zod';
import { ClientAccessLevel } from '@prisma/client';

export const createClientSchema = {
  body: z.object({
    name: z.string().min(2).max(150),
<<<<<<< HEAD
    city: z.string().max(100).optional(),
    country: z.string().max(100).optional(),
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    industry: z.string().max(100).optional(),
    website: z.string().url().max(300).optional().or(z.literal('')),
    logoUrl: z.string().url().max(500).optional().or(z.literal('')),
    contactName: z.string().max(150).optional(),
    contactEmail: z.string().email().max(191).optional().or(z.literal('')),
    contactPhone: z.string().max(50).optional(),
    timezone: z.string().max(64).optional().default('UTC'),
    requiresClientApproval: z.boolean().optional().default(false),
    notes: z.string().max(4000).optional(),
  }),
};

export const updateClientSchema = {
  body: z.object({
    name: z.string().min(2).max(150).optional(),
<<<<<<< HEAD
    city: z.string().max(100).nullable().optional(),
    country: z.string().max(100).nullable().optional(),
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    industry: z.string().max(100).nullable().optional(),
    website: z.string().url().max(300).nullable().optional().or(z.literal('')),
    logoUrl: z.string().url().max(500).nullable().optional().or(z.literal('')),
    contactName: z.string().max(150).nullable().optional(),
    contactEmail: z.string().email().max(191).nullable().optional().or(z.literal('')),
    contactPhone: z.string().max(50).nullable().optional(),
    timezone: z.string().max(64).optional(),
    requiresClientApproval: z.boolean().optional(),
    notes: z.string().max(4000).nullable().optional(),
  }),
};

export const assignTeamMemberSchema = {
  body: z.object({
    userId: z.string().min(1),
    accessLevel: z.nativeEnum(ClientAccessLevel).default(ClientAccessLevel.CREATOR),
  }),
};
