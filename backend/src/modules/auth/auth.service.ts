import { RoleCode } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import { hashPassword, comparePassword } from '../../utils/password';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  parseDurationToMs,
} from '../../utils/jwt';
import { generateRandomToken, sha256 } from '../../utils/crypto';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../../utils/errors';
import { sendEmail } from '../../services/email/email.service';
import { recordAuditLog } from '../../services/audit.service';

async function issueTokenPair(params: {
  userId: string;
  email: string;
  roleCode: RoleCode;
  agencyId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const jti = generateRandomToken(16);
  const accessToken = signAccessToken({
    sub: params.userId,
    email: params.email,
    role: params.roleCode,
    agencyId: params.agencyId,
  });
  const refreshToken = signRefreshToken({
    sub: params.userId,
    jti,
  });

  const expiresAt = new Date(Date.now() + parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN));

  await prisma.refreshToken.create({
    data: {
      userId: params.userId,
      tokenHash: sha256(refreshToken),
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
      expiresAt,
    },
  });

  return { accessToken, refreshToken, expiresAt };
}

export async function registerUser(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  timezone?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const email = input.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  const agency = await prisma.agency.findFirst({ where: { isActive: true } });
  if (!agency) {
    throw new BadRequestError('Agency not initialized. Run database seed first.');
  }

  // Self-registration defaults to CONTENT_CREATOR (privileged roles must be assigned via Admin Panel)
  const role = await prisma.role.findUnique({ where: { code: RoleCode.CONTENT_CREATOR } });
  if (!role) {
    throw new BadRequestError('System roles not seeded.');
  }

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      agencyId: agency.id,
      roleId: role.id,
      email,
      passwordHash,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      timezone: input.timezone || env.DEFAULT_TIMEZONE,
    },
    include: { role: true },
  });

  const tokens = await issueTokenPair({
    userId: user.id,
    email: user.email,
    roleCode: user.role.code,
    agencyId: user.agencyId,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  });

  await recordAuditLog({
    userId: user.id,
    action: 'auth.register',
    resourceType: 'user',
    resourceId: user.id,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      timezone: user.timezone,
      role: user.role.code,
    },
    ...tokens,
  };
}

export async function loginUser(input: {
  email: string;
  password: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const email = input.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      role: {
        include: {
          rolePermissions: { include: { permission: true } },
        },
      },
    },
  });

  if (!user || !user.isActive) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const tokens = await issueTokenPair({
    userId: user.id,
    email: user.email,
    roleCode: user.role.code,
    agencyId: user.agencyId,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  });

  await recordAuditLog({
    userId: user.id,
    action: 'auth.login',
    resourceType: 'user',
    resourceId: user.id,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      timezone: user.timezone,
      avatarUrl: user.avatarUrl,
      role: user.role.code,
      permissions: user.role.rolePermissions.map((rp) => rp.permission.code),
    },
    ...tokens,
  };
}

export async function refreshAuthToken(input: {
  refreshToken: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  let payload;
  try {
    payload = verifyRefreshToken(input.refreshToken);
  } catch {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const tokenHash = sha256(input.refreshToken);
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: { include: { role: true } } },
  });

  if (!stored || stored.revokedAt || stored.expiresAt <= new Date() || !stored.user.isActive) {
    throw new UnauthorizedError('Refresh token has been revoked or expired');
  }

  if (stored.userId !== payload.sub) {
    throw new UnauthorizedError('Token subject mismatch');
  }

  // Rotate token: revoke previous and issue fresh pair
  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  return issueTokenPair({
    userId: stored.user.id,
    email: stored.user.email,
    roleCode: stored.user.role.code,
    agencyId: stored.user.agencyId,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  });
}

export async function logoutUser(userId: string, refreshToken?: string) {
  if (refreshToken) {
    await prisma.refreshToken.updateMany({
      where: { userId, tokenHash: sha256(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } else {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}

export async function initiateForgotPassword(emailRaw: string) {
  const email = emailRaw.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return generic success message to prevent email enumeration
  if (!user || !user.isActive) {
    return { message: 'If an account exists for that email, a password reset link has been sent.' };
  }

  const rawToken = generateRandomToken(32);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: sha256(rawToken),
      expiresAt,
    },
  });

  const resetUrl = `${env.FRONTEND_URL.replace(/\/+$/, '')}/reset-password?token=${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Password Reset Request',
    text: `You requested a password reset. Use this link within 1 hour: ${resetUrl}`,
  });

  return {
    message: 'If an account exists for that email, a password reset link has been sent.',
    ...(env.NODE_ENV === 'development' && !env.SMTP_HOST ? { devResetToken: rawToken } : {}),
  };
}

export async function resetPassword(token: string, newPassword: string) {
  const tokenHash = sha256(token);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!record || record.usedAt || record.expiresAt <= new Date()) {
    throw new BadRequestError('Password reset token is invalid or has expired');
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.refreshToken.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await recordAuditLog({
    userId: record.userId,
    action: 'auth.password_reset',
    resourceType: 'user',
    resourceId: record.userId,
  });
}

export async function getCurrentUserProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      role: { include: { rolePermissions: { include: { permission: true } } } },
      clientMemberships: {
        include: { client: { select: { id: true, clientCode: true, name: true, isActive: true } } },
      },
    },
  });
  if (!user) throw new NotFoundError('User not found');

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    timezone: user.timezone,
    avatarUrl: user.avatarUrl,
    role: user.role.code,
    permissions: user.role.rolePermissions.map((rp) => rp.permission.code),
    assignedClients: user.clientMemberships.map((m) => ({
      ...m.client,
      accessLevel: m.accessLevel,
    })),
  };
}

export async function updateCurrentUserProfile(
  userId: string,
  data: { firstName?: string; lastName?: string; timezone?: string; avatarUrl?: string | null }
) {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      timezone: true,
      avatarUrl: true,
    },
  });
}

export async function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError('User not found');

  const ok = await comparePassword(currentPassword, user.passwordHash);
  if (!ok) {
    throw new BadRequestError('Current password is incorrect');
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });

  await recordAuditLog({
    userId,
    action: 'auth.password_changed',
    resourceType: 'user',
    resourceId: userId,
  });
}
