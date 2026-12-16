import { ConnectionStatus, NotificationType, PlatformType, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { PLATFORM_SPECS } from '../../config/platforms';
import { AuthenticatedUser } from '../../types/express';
import { assertClientAccess, getAccessibleClientIds } from '../../middleware/clientScope.middleware';
import { encryptSecret, decryptSecret, generateRandomToken } from '../../utils/crypto';
import { BadRequestError, NotFoundError } from '../../utils/errors';
import { getAllPlatformStatuses, getPlatformService } from '../../services/platforms';
import { recordAuditLog } from '../../services/audit.service';
import { enqueueNotification } from '../../queues';

export function parsePlatformParam(raw: string): PlatformType {
  const upper = raw.toUpperCase();
  if (upper === 'FACEBOOK') return PlatformType.FACEBOOK;
  if (upper === 'INSTAGRAM') return PlatformType.INSTAGRAM;
  if (upper === 'LINKEDIN') return PlatformType.LINKEDIN;
  throw new BadRequestError(`Unsupported social platform: ${raw}`);
}

export function getPlatformsMetadata() {
  const statuses = new Map(getAllPlatformStatuses().map((s) => [s.platform, s.configured]));
  return Object.values(PLATFORM_SPECS).map((spec) => ({
    ...spec,
    configured: statuses.get(spec.code) ?? false,
  }));
}

export async function listSocialAccounts(
  user: AuthenticatedUser,
  filters: { clientId?: string; platformType?: PlatformType; connectionStatus?: ConnectionStatus }
) {
  if (filters.clientId) {
    await assertClientAccess(user, filters.clientId);
  }
  const accessibleIds = await getAccessibleClientIds(user);

  const where: Prisma.SocialAccountWhereInput = {
    client: { agencyId: user.agencyId },
    ...(filters.clientId
      ? { clientId: filters.clientId }
      : accessibleIds !== null
        ? { clientId: { in: accessibleIds } }
        : {}),
    ...(filters.platformType ? { platformType: filters.platformType } : {}),
    ...(filters.connectionStatus ? { connectionStatus: filters.connectionStatus } : {}),
  };

  // Never select encryptedAccessToken or encryptedRefreshToken in API responses
  return prisma.socialAccount.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      clientId: true,
      platformType: true,
      accountType: true,
      externalAccountId: true,
      accountName: true,
      username: true,
      profileUrl: true,
      avatarUrl: true,
      tokenExpiresAt: true,
      scopes: true,
      connectionStatus: true,
      lastError: true,
      lastSyncedAt: true,
      metadata: true,
      createdAt: true,
      updatedAt: true,
      client: { select: { id: true, clientCode: true, name: true } },
    },
  });
}

export async function initiateOAuthFlow(
  user: AuthenticatedUser,
  platform: PlatformType,
  clientId: string,
  redirectUrl?: string
) {
  await assertClientAccess(user, clientId);
  const service = getPlatformService(platform);
  const state = generateRandomToken(24);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.oAuthState.create({
    data: {
      state,
      userId: user.id,
      clientId,
      platformType: platform,
      redirectUrl: redirectUrl ?? null,
      expiresAt,
    },
  });

  const authorizationUrl = service.buildAuthorizationUrl(state);

  await recordAuditLog({
    userId: user.id,
    clientId,
    action: 'social_account.oauth_initiated',
    resourceType: 'social_account',
    metadata: { platform },
  });

  return { authorizationUrl, state, expiresAt };
}

export async function completeOAuthCallback(params: {
  platform: PlatformType;
  code: string;
  state: string;
}) {
  const oauthState = await prisma.oAuthState.findUnique({
    where: { state: params.state },
  });

  if (
    !oauthState ||
    oauthState.consumedAt ||
    oauthState.expiresAt <= new Date() ||
    oauthState.platformType !== params.platform
  ) {
    throw new BadRequestError('Invalid, mismatched, or expired OAuth state parameter');
  }

  await prisma.oAuthState.update({
    where: { id: oauthState.id },
    data: { consumedAt: new Date() },
  });

  const platformRow = await prisma.socialPlatform.findUnique({
    where: { code: params.platform },
  });
  if (!platformRow) {
    throw new BadRequestError(`Platform ${params.platform} is not seeded in social_platforms`);
  }

  const service = getPlatformService(params.platform);
  const discovered = await service.handleOAuthCallback(params.code);

  const connectedAccounts = [];
  for (const item of discovered) {
    const account = await prisma.socialAccount.upsert({
      where: {
        clientId_platformType_externalAccountId: {
          clientId: oauthState.clientId,
          platformType: params.platform,
          externalAccountId: item.externalAccountId,
        },
      },
      update: {
        accountType: item.accountType,
        accountName: item.accountName,
        username: item.username ?? null,
        profileUrl: item.profileUrl ?? null,
        avatarUrl: item.avatarUrl ?? null,
        encryptedAccessToken: encryptSecret(item.accessToken),
        encryptedRefreshToken: item.refreshToken ? encryptSecret(item.refreshToken) : null,
        tokenExpiresAt: item.tokenExpiresAt ?? null,
        scopes: item.scopes as Prisma.InputJsonValue,
        connectionStatus: ConnectionStatus.CONNECTED,
        lastError: null,
        connectedById: oauthState.userId,
        metadata: (item.metadata as Prisma.InputJsonValue) ?? undefined,
      },
      create: {
        clientId: oauthState.clientId,
        platformId: platformRow.id,
        platformType: params.platform,
        accountType: item.accountType,
        externalAccountId: item.externalAccountId,
        accountName: item.accountName,
        username: item.username ?? null,
        profileUrl: item.profileUrl ?? null,
        avatarUrl: item.avatarUrl ?? null,
        encryptedAccessToken: encryptSecret(item.accessToken),
        encryptedRefreshToken: item.refreshToken ? encryptSecret(item.refreshToken) : null,
        tokenExpiresAt: item.tokenExpiresAt ?? null,
        scopes: item.scopes as Prisma.InputJsonValue,
        connectionStatus: ConnectionStatus.CONNECTED,
        connectedById: oauthState.userId,
        metadata: (item.metadata as Prisma.InputJsonValue) ?? undefined,
      },
      select: {
        id: true,
        clientId: true,
        platformType: true,
        accountType: true,
        externalAccountId: true,
        accountName: true,
        username: true,
        connectionStatus: true,
        tokenExpiresAt: true,
      },
    });
    connectedAccounts.push(account);
  }

  await recordAuditLog({
    userId: oauthState.userId,
    clientId: oauthState.clientId,
    action: 'social_account.connected',
    resourceType: 'social_account',
    metadata: { platform: params.platform, count: connectedAccounts.length },
  });

  return {
    clientId: oauthState.clientId,
    redirectUrl: oauthState.redirectUrl,
    connectedAccounts,
  };
}

export async function refreshSocialAccountToken(user: AuthenticatedUser, accountId: string) {
  const account = await prisma.socialAccount.findUnique({ where: { id: accountId } });
  if (!account) throw new NotFoundError('Social account not found');
  await assertClientAccess(user, account.clientId);

  const service = getPlatformService(account.platformType);
  if (!service.refreshToken) {
    throw new BadRequestError(
      `${account.platformType} does not support programmatic refresh tokens; please reconnect via OAuth.`
    );
  }

  const accessToken = decryptSecret(account.encryptedAccessToken);
  const refreshToken = account.encryptedRefreshToken
    ? decryptSecret(account.encryptedRefreshToken)
    : null;

  const refreshed = await service.refreshToken({ accessToken, refreshToken });

  const updated = await prisma.socialAccount.update({
    where: { id: accountId },
    data: {
      encryptedAccessToken: encryptSecret(refreshed.accessToken),
      ...(refreshed.refreshToken
        ? { encryptedRefreshToken: encryptSecret(refreshed.refreshToken) }
        : {}),
      tokenExpiresAt: refreshed.tokenExpiresAt ?? account.tokenExpiresAt,
      connectionStatus: ConnectionStatus.CONNECTED,
      lastError: null,
    },
    select: {
      id: true,
      platformType: true,
      accountName: true,
      connectionStatus: true,
      tokenExpiresAt: true,
    },
  });

  await recordAuditLog({
    userId: user.id,
    clientId: account.clientId,
    action: 'social_account.token_refreshed',
    resourceType: 'social_account',
    resourceId: accountId,
  });

  return updated;
}

export async function disconnectSocialAccount(user: AuthenticatedUser, accountId: string) {
  const account = await prisma.socialAccount.findUnique({ where: { id: accountId } });
  if (!account) throw new NotFoundError('Social account not found');
  await assertClientAccess(user, account.clientId);

  const updated = await prisma.socialAccount.update({
    where: { id: accountId },
    data: {
      connectionStatus: ConnectionStatus.DISCONNECTED,
      encryptedAccessToken: encryptSecret('REVOKED'),
      encryptedRefreshToken: null,
      tokenExpiresAt: null,
      lastError: 'Disconnected by user',
    },
    select: {
      id: true,
      clientId: true,
      platformType: true,
      accountName: true,
      connectionStatus: true,
    },
  });

  await recordAuditLog({
    userId: user.id,
    clientId: account.clientId,
    action: 'social_account.disconnected',
    resourceType: 'social_account',
    resourceId: accountId,
  });

  await enqueueNotification({
    mode: 'client_stakeholders',
    clientId: account.clientId,
    type: NotificationType.ACCOUNT_DISCONNECTED,
    title: `${account.platformType} account disconnected`,
    message: `${account.accountName} was disconnected. Scheduled posts targeting this account will fail until reconnected.`,
    entityType: 'social_account',
    entityId: account.id,
  });

  return updated;
}
