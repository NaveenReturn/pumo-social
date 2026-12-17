import { DestinationStatus, JobStatus, Prisma, RoleCode } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { PLATFORM_SPECS } from '../../config/platforms';
import { AuthenticatedUser } from '../../types/express';
import { hashPassword } from '../../utils/password';
import { BadRequestError, ConflictError, NotFoundError } from '../../utils/errors';
import { recordAuditLog } from '../../services/audit.service';
import { getAllPlatformStatuses } from '../../services/platforms';
import {
  enqueuePublishDestinationJob,
  getAllQueueStats,
  runJobReconciliation,
} from '../../queues';

export async function listUsers(
  actor: AuthenticatedUser,
  filters: { search?: string; roleCode?: RoleCode; isActive?: string; skip: number; limit: number }
) {
  const where: Prisma.UserWhereInput = {
    agencyId: actor.agencyId,
    ...(filters.roleCode ? { role: { code: filters.roleCode } } : {}),
    ...(filters.isActive !== undefined ? { isActive: filters.isActive === 'true' } : {}),
    ...(filters.search
      ? {
          OR: [
            { email: { contains: filters.search } },
            { firstName: { contains: filters.search } },
            { lastName: { contains: filters.search } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: filters.skip,
      take: filters.limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        timezone: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { id: true, code: true, name: true } },
        _count: { select: { clientMemberships: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return { items, total };
}

export async function createUser(
  actor: AuthenticatedUser,
  data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    roleCode: RoleCode;
    timezone?: string;
  }
) {
  const email = data.email.trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new ConflictError('Email is already registered');

  const role = await prisma.role.findUnique({ where: { code: data.roleCode } });
  if (!role) throw new BadRequestError(`Role ${data.roleCode} not found`);

  const passwordHash = await hashPassword(data.password);
  const created = await prisma.user.create({
    data: {
      agencyId: actor.agencyId,
      roleId: role.id,
      email,
      passwordHash,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      timezone: data.timezone || 'UTC',
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      timezone: true,
      isActive: true,
      role: { select: { code: true, name: true } },
    },
  });

  await recordAuditLog({
    userId: actor.id,
    action: 'admin.user_created',
    resourceType: 'user',
    resourceId: created.id,
    newData: { email: created.email, roleCode: data.roleCode },
  });

  return created;
}

export async function updateUser(
  actor: AuthenticatedUser,
  userId: string,
  data: {
    firstName?: string;
    lastName?: string;
    roleCode?: RoleCode;
    timezone?: string;
    isActive?: boolean;
  }
) {
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target || target.agencyId !== actor.agencyId) {
    throw new NotFoundError('User not found');
  }

  let roleId = target.roleId;
  if (data.roleCode) {
    const role = await prisma.role.findUnique({ where: { code: data.roleCode } });
    if (!role) throw new BadRequestError(`Role ${data.roleCode} not found`);
    roleId = role.id;
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      roleId,
      ...(data.firstName !== undefined ? { firstName: data.firstName.trim() } : {}),
      ...(data.lastName !== undefined ? { lastName: data.lastName.trim() } : {}),
      ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      timezone: true,
      isActive: true,
      role: { select: { code: true, name: true } },
    },
  });

  await recordAuditLog({
    userId: actor.id,
    action: 'admin.user_updated',
    resourceType: 'user',
    resourceId: userId,
    newData: data,
  });

  return updated;
}

export async function listRolesAndPermissions() {
  const [roles, permissions] = await Promise.all([
    prisma.role.findMany({
      include: {
        rolePermissions: { include: { permission: true } },
        _count: { select: { users: true } },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { code: 'asc' }] }),
  ]);

  return {
    roles: roles.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      description: r.description,
      userCount: r._count.users,
      permissions: r.rolePermissions.map((rp) => rp.permission.code),
    })),
    allPermissions: permissions,
  };
}

export async function updateRolePermissions(
  actor: AuthenticatedUser,
  roleId: string,
  permissionCodes: string[]
) {
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) throw new NotFoundError('Role not found');
  if (role.code === RoleCode.SUPER_ADMIN) {
    throw new BadRequestError('SUPER_ADMIN permissions cannot be restricted');
  }

  const permissions = await prisma.permission.findMany({
    where: { code: { in: permissionCodes } },
  });

  await prisma.$transaction([
    prisma.rolePermission.deleteMany({ where: { roleId } }),
    prisma.rolePermission.createMany({
      data: permissions.map((p) => ({ roleId, permissionId: p.id })),
    }),
  ]);

  await recordAuditLog({
    userId: actor.id,
    action: 'admin.role_permissions_updated',
    resourceType: 'role',
    resourceId: roleId,
    newData: { permissionCodes },
  });

  return { roleId, roleCode: role.code, permissions: permissions.map((p) => p.code) };
}

export async function getJobsOverview(filters: {
  status?: JobStatus;
  clientId?: string;
  skip: number;
  limit: number;
}) {
  const where: Prisma.ScheduledJobWhereInput = {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.clientId ? { clientId: filters.clientId } : {}),
  };

  const [queueStats, items, total] = await Promise.all([
    getAllQueueStats().catch(() => []),
    prisma.scheduledJob.findMany({
      where,
      skip: filters.skip,
      take: filters.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        client: { select: { id: true, clientCode: true, name: true } },
        post: { select: { id: true, title: true, status: true } },
        postDestination: {
          select: {
            id: true,
            platformType: true,
            status: true,
            lastError: true,
            socialAccount: { select: { accountName: true } },
          },
        },
      },
    }),
    prisma.scheduledJob.count({ where }),
  ]);

  return { queueStats, items, total };
}

export async function retryScheduledJob(actor: AuthenticatedUser, scheduledJobId: string) {
  const job = await prisma.scheduledJob.findUnique({
    where: { id: scheduledJobId },
    include: { postDestination: true },
  });
  if (!job) throw new NotFoundError('Scheduled job not found');

  if (job.postDestination.externalPostId) {
    throw new BadRequestError('Destination was already published; retry skipped to prevent duplicates');
  }

  await prisma.postDestination.update({
    where: { id: job.postDestinationId },
    data: { status: DestinationStatus.SCHEDULED, lastError: null, lastErrorCode: null },
  });

  const newJob = await enqueuePublishDestinationJob({
    postId: job.postId,
    postDestinationId: job.postDestinationId,
    clientId: job.clientId,
    idempotencyKey: job.postDestination.idempotencyKey,
    scheduledFor: new Date(),
  });

  await recordAuditLog({
    userId: actor.id,
    clientId: job.clientId,
    action: 'admin.job_retried',
    resourceType: 'scheduled_job',
    resourceId: newJob.id,
    metadata: { previousScheduledJobId: scheduledJobId },
  });

  return newJob;
}

export async function triggerManualReconcile(actor: AuthenticatedUser) {
  const summary = await runJobReconciliation();
  await recordAuditLog({
    userId: actor.id,
    action: 'admin.jobs_reconciled',
    resourceType: 'scheduled_job',
    metadata: summary,
  });
  return summary;
}

export async function getIntegrationsOverview() {
  const configuredMap = new Map(getAllPlatformStatuses().map((s) => [s.platform, s.configured]));
  const accountCounts = await prisma.socialAccount.groupBy({
    by: ['platformType', 'connectionStatus'],
    _count: { _all: true },
  });

  return Object.values(PLATFORM_SPECS).map((spec) => {
    const counts = accountCounts
      .filter((c) => c.platformType === spec.code)
      .reduce<Record<string, number>>((acc, row) => {
        acc[row.connectionStatus] = row._count._all;
        return acc;
      }, {});

    return {
      ...spec,
      configured: configuredMap.get(spec.code) ?? false,
      accountCounts: counts,
    };
  });
}

export async function listAuditLogs(filters: {
  clientId?: string;
  userId?: string;
  action?: string;
  resourceType?: string;
  skip: number;
  limit: number;
}) {
  const where: Prisma.AuditLogWhereInput = {
    ...(filters.clientId ? { clientId: filters.clientId } : {}),
    ...(filters.userId ? { userId: filters.userId } : {}),
    ...(filters.action ? { action: { contains: filters.action } } : {}),
    ...(filters.resourceType ? { resourceType: filters.resourceType } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip: filters.skip,
      take: filters.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
        client: { select: { id: true, clientCode: true, name: true } },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { items, total };
}

export async function listSettings() {
  return prisma.appSetting.findMany({ orderBy: [{ category: 'asc' }, { key: 'asc' }] });
}

export async function upsertSetting(
  actor: AuthenticatedUser,
  key: string,
  data: { value: unknown; category?: string; description?: string }
) {
  const setting = await prisma.appSetting.upsert({
    where: { key },
    update: {
      value: data.value as Prisma.InputJsonValue,
      ...(data.category ? { category: data.category } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      updatedById: actor.id,
    },
    create: {
      key,
      value: data.value as Prisma.InputJsonValue,
      category: data.category || 'general',
      description: data.description || null,
      updatedById: actor.id,
    },
  });

  await recordAuditLog({
    userId: actor.id,
    action: 'admin.setting_updated',
    resourceType: 'app_setting',
    resourceId: setting.id,
    newData: { key, value: data.value },
  });

  return setting;
}
