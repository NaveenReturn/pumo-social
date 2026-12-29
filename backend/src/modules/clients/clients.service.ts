import { ClientAccessLevel, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AuthenticatedUser } from '../../types/express';
import { getAccessibleClientIds } from '../../middleware/clientScope.middleware';
import { NotFoundError } from '../../utils/errors';
import { recordAuditLog } from '../../services/audit.service';

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'client'
  );
}

<<<<<<< HEAD
const defaultBranchLocations: Record<string, { city: string; country: string }> = {
  'Pumo Technovation Gandhipuram': { city: 'Coimbatore', country: 'India' },
  'Pumo Technovation Race Course': { city: 'Coimbatore', country: 'India' },
  'Pumo Technovation Malumichampatti': { city: 'Coimbatore', country: 'India' },
  'Pumo Technovation Saravanampatti': { city: 'Coimbatore', country: 'India' },
  'Pumo Technovation Thudiyalur': { city: 'Coimbatore', country: 'India' },
  'Pumo Technovation Vadapalani': { city: 'Chennai', country: 'India' },
  'Pumo Technovation Velacherry': { city: 'Chennai', country: 'India' },
};

=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
async function generateUniqueClientCode(): Promise<string> {
  const count = await prisma.client.count();
  let seq = count + 1001;
  while (true) {
    const code = `CL-${seq}`;
    const exists = await prisma.client.findUnique({ where: { clientCode: code }, select: { id: true } });
    if (!exists) return code;
    seq++;
  }
}

export async function listClients(
  user: AuthenticatedUser,
  filters: { search?: string; isActive?: string; skip: number; limit: number }
) {
  const accessibleIds = await getAccessibleClientIds(user);

  const where: Prisma.ClientWhereInput = {
    agencyId: user.agencyId,
    ...(accessibleIds !== null ? { id: { in: accessibleIds } } : {}),
    ...(filters.isActive !== undefined ? { isActive: filters.isActive === 'true' } : {}),
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search } },
            { clientCode: { contains: filters.search } },
            { industry: { contains: filters.search } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.client.findMany({
      where,
      skip: filters.skip,
      take: filters.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            socialAccounts: true,
            posts: true,
            clientUsers: true,
          },
        },
      },
    }),
    prisma.client.count({ where }),
  ]);

  return { items, total };
}

export async function createClient(
  user: AuthenticatedUser,
  data: {
    name: string;
<<<<<<< HEAD
    city?: string;
    country?: string;
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    industry?: string;
    website?: string;
    logoUrl?: string;
    contactName?: string;
    contactEmail?: string;
    contactPhone?: string;
    timezone?: string;
    requiresClientApproval?: boolean;
    notes?: string;
  }
) {
  const clientCode = await generateUniqueClientCode();
<<<<<<< HEAD
  const name = data.name.trim();
  const locationDefaults = defaultBranchLocations[name];
  const baseSlug = slugify(name);
=======
  const baseSlug = slugify(data.name);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  const slug = `${baseSlug}-${clientCode.toLowerCase()}`;

  const client = await prisma.client.create({
    data: {
      agencyId: user.agencyId,
      clientCode,
      slug,
<<<<<<< HEAD
      name,
      city: data.city?.trim() || locationDefaults?.city || null,
      country: data.country?.trim() || locationDefaults?.country || null,
=======
      name: data.name.trim(),
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      industry: data.industry || null,
      website: data.website || null,
      logoUrl: data.logoUrl || null,
      contactName: data.contactName || null,
      contactEmail: data.contactEmail || null,
      contactPhone: data.contactPhone || null,
      timezone: data.timezone || 'UTC',
      requiresClientApproval: data.requiresClientApproval ?? false,
      notes: data.notes || null,
    },
  });

  await recordAuditLog({
    userId: user.id,
    clientId: client.id,
    action: 'client.created',
    resourceType: 'client',
    resourceId: client.id,
    newData: { name: client.name, clientCode: client.clientCode },
  });

  return client;
}

export async function getClientProfile(clientId: string) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
    include: {
      socialAccounts: {
        select: {
          id: true,
          platformType: true,
          accountType: true,
          accountName: true,
          username: true,
          avatarUrl: true,
          connectionStatus: true,
          tokenExpiresAt: true,
          lastSyncedAt: true,
        },
      },
      clientUsers: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: { select: { code: true, name: true } },
            },
          },
        },
      },
      _count: {
        select: { posts: true, mediaAssets: true, socialAccounts: true },
      },
    },
  });

  if (!client) throw new NotFoundError('Client not found');
  return client;
}

export async function updateClient(
  user: AuthenticatedUser,
  clientId: string,
  data: Record<string, unknown>
) {
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    cleaned[k] = v === '' ? null : v;
  }

  const updated = await prisma.client.update({
    where: { id: clientId },
    data: cleaned,
  });

  await recordAuditLog({
    userId: user.id,
    clientId,
    action: 'client.updated',
    resourceType: 'client',
    resourceId: clientId,
    newData: cleaned,
  });

  return updated;
}

export async function setClientActiveStatus(
  user: AuthenticatedUser,
  clientId: string,
  isActive: boolean
) {
  const updated = await prisma.client.update({
    where: { id: clientId },
    data: { isActive },
  });

  await recordAuditLog({
    userId: user.id,
    clientId,
    action: isActive ? 'client.activated' : 'client.deactivated',
    resourceType: 'client',
    resourceId: clientId,
  });

  return updated;
}

export async function listClientTeam(clientId: string) {
  return prisma.clientUser.findMany({
    where: { clientId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          isActive: true,
          role: { select: { code: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function assignTeamMember(
  actor: AuthenticatedUser,
  clientId: string,
  targetUserId: string,
  accessLevel: ClientAccessLevel
) {
  const target = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!target || target.agencyId !== actor.agencyId) {
    throw new NotFoundError('Target user not found');
  }

  const membership = await prisma.clientUser.upsert({
    where: { clientId_userId: { clientId, userId: targetUserId } },
    update: { accessLevel, assignedById: actor.id },
    create: {
      clientId,
      userId: targetUserId,
      accessLevel,
      assignedById: actor.id,
    },
    include: {
      user: { select: { id: true, email: true, firstName: true, lastName: true } },
    },
  });

  await recordAuditLog({
    userId: actor.id,
    clientId,
    action: 'client.team_assigned',
    resourceType: 'client_user',
    resourceId: membership.id,
    newData: { targetUserId, accessLevel },
  });

  return membership;
}

export async function removeTeamMember(
  actor: AuthenticatedUser,
  clientId: string,
  targetUserId: string
) {
  await prisma.clientUser.delete({
    where: { clientId_userId: { clientId, userId: targetUserId } },
  });

  await recordAuditLog({
    userId: actor.id,
    clientId,
    action: 'client.team_removed',
    resourceType: 'client_user',
    newData: { targetUserId },
  });
}

export async function getClientPublishingHistory(
  clientId: string,
  pagination: { skip: number; limit: number }
) {
  const where: Prisma.PublishingLogWhereInput = { post: { clientId } };
  const [items, total] = await Promise.all([
    prisma.publishingLog.findMany({
      where,
      skip: pagination.skip,
      take: pagination.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        post: { select: { id: true, title: true, status: true } },
        socialAccount: { select: { id: true, platformType: true, accountName: true } },
      },
    }),
    prisma.publishingLog.count({ where }),
  ]);

  return { items, total };
}
