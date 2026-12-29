<<<<<<< HEAD
import { ConnectionStatus, NotificationType, PlatformType, Prisma, SocialAccountType } from '@prisma/client';
import { env } from '../../config/env';
=======
import { ConnectionStatus, NotificationType, PlatformType, Prisma } from '@prisma/client';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { prisma } from '../../config/prisma';
import { PLATFORM_SPECS } from '../../config/platforms';
import { AuthenticatedUser } from '../../types/express';
import { assertClientAccess, getAccessibleClientIds } from '../../middleware/clientScope.middleware';
import { encryptSecret, decryptSecret, generateRandomToken } from '../../utils/crypto';
<<<<<<< HEAD
import { BadRequestError, NotFoundError, ServiceUnavailableError } from '../../utils/errors';
=======
import { BadRequestError, NotFoundError } from '../../utils/errors';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
<<<<<<< HEAD
  const metaTokenConfigured = Boolean(env.META_ACCESS_TOKEN?.trim());
  return Object.values(PLATFORM_SPECS).map((spec) => ({
    ...spec,
    configured: statuses.get(spec.code) ?? false,
    envTokenConfigured:
      spec.code === PlatformType.FACEBOOK || spec.code === PlatformType.INSTAGRAM
        ? metaTokenConfigured
        : false,
=======
  return Object.values(PLATFORM_SPECS).map((spec) => ({
    ...spec,
    configured: statuses.get(spec.code) ?? false,
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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

<<<<<<< HEAD
export async function syncMetaAccountsFromEnvToken(user: AuthenticatedUser, clientId: string) {
  await assertClientAccess(user, clientId);

  const rawToken = env.META_ACCESS_TOKEN?.trim();
  if (!rawToken) {
    throw new ServiceUnavailableError(
      'META_ACCESS_TOKEN is not configured in backend .env',
      undefined,
      'META_TOKEN_NOT_CONFIGURED'
    );
  }

  const graphBase = `https://graph.facebook.com/${env.META_GRAPH_API_VERSION}`;

  // Automatically upgrade a short-lived User Access Token to a long-lived token (~60 days)
  // so derived Page Access Tokens do not expire after 1-2 hours.
  let accessToken = rawToken;
  if (env.META_APP_ID && env.META_APP_SECRET) {
    try {
      const exchangeUrl = new URL(`${graphBase}/oauth/access_token`);
      exchangeUrl.searchParams.set('grant_type', 'fb_exchange_token');
      exchangeUrl.searchParams.set('client_id', env.META_APP_ID);
      exchangeUrl.searchParams.set('client_secret', env.META_APP_SECRET);
      exchangeUrl.searchParams.set('fb_exchange_token', rawToken);
      const exchangeRes = await fetch(exchangeUrl.toString());
      const exchangeJson = (await exchangeRes.json().catch(() => ({}))) as {
        access_token?: string;
      };
      if (exchangeRes.ok && exchangeJson.access_token) {
        accessToken = exchangeJson.access_token;
      }
    } catch {
      // Fall back to configured token if exchange fails
    }
  }

  const pagesUrl = new URL(`${graphBase}/me/accounts`);
  pagesUrl.searchParams.set(
    'fields',
    'id,name,username,link,picture{url},access_token,tasks,category,instagram_business_account{id,username,name,profile_picture_url,followers_count}'
  );
  pagesUrl.searchParams.set('access_token', accessToken);

  const res = await fetch(pagesUrl.toString());
  const json = (await res.json().catch(() => ({}))) as {
    data?: Array<Record<string, any>>;
    error?: { message?: string; code?: number };
  };

  if (!res.ok || json.error) {
    throw new BadRequestError(
      json.error?.message || `Meta Graph API returned HTTP ${res.status}`
    );
  }

  const pages = Array.isArray(json.data) ? json.data : [];
  if (pages.length === 0) {
    throw new BadRequestError(
      'No Facebook Pages were returned for the configured META_ACCESS_TOKEN.'
    );
  }

  const [fbPlatform, igPlatform] = await Promise.all([
    prisma.socialPlatform.findUnique({ where: { code: PlatformType.FACEBOOK } }),
    prisma.socialPlatform.findUnique({ where: { code: PlatformType.INSTAGRAM } }),
  ]);

  if (!fbPlatform) {
    throw new BadRequestError('Platform FACEBOOK is not seeded in social_platforms');
  }

  const connectedAccounts = [];
  for (const page of pages) {
    const tasks: string[] = Array.isArray(page.tasks) ? page.tasks : [];
    const pageToken = page.access_token ? String(page.access_token) : '';
    const eligible =
      Boolean(pageToken) &&
      (tasks.length === 0 || tasks.includes('CREATE_CONTENT') || tasks.includes('MANAGE'));

    if (!eligible) continue;

    const fbAccount = await prisma.socialAccount.upsert({
      where: {
        clientId_platformType_externalAccountId: {
          clientId,
          platformType: PlatformType.FACEBOOK,
          externalAccountId: String(page.id),
        },
      },
      update: {
        accountType: SocialAccountType.FACEBOOK_PAGE,
        accountName: String(page.name),
        username: page.username ? String(page.username) : null,
        profileUrl: page.link ? String(page.link) : `https://www.facebook.com/${page.id}`,
        avatarUrl: page.picture?.data?.url ?? null,
        encryptedAccessToken: encryptSecret(pageToken),
        encryptedRefreshToken: null,
        tokenExpiresAt: null,
        scopes: PLATFORM_SPECS[PlatformType.FACEBOOK].requiredScopes as Prisma.InputJsonValue,
        connectionStatus: ConnectionStatus.CONNECTED,
        lastError: null,
        lastSyncedAt: new Date(),
        connectedById: user.id,
        metadata: {
          category: page.category ?? null,
          tasks,
          source: 'env_token',
        } as Prisma.InputJsonValue,
      },
      create: {
        clientId,
        platformId: fbPlatform.id,
        platformType: PlatformType.FACEBOOK,
        accountType: SocialAccountType.FACEBOOK_PAGE,
        externalAccountId: String(page.id),
        accountName: String(page.name),
        username: page.username ? String(page.username) : null,
        profileUrl: page.link ? String(page.link) : `https://www.facebook.com/${page.id}`,
        avatarUrl: page.picture?.data?.url ?? null,
        encryptedAccessToken: encryptSecret(pageToken),
        encryptedRefreshToken: null,
        tokenExpiresAt: null,
        scopes: PLATFORM_SPECS[PlatformType.FACEBOOK].requiredScopes as Prisma.InputJsonValue,
        connectionStatus: ConnectionStatus.CONNECTED,
        lastSyncedAt: new Date(),
        connectedById: user.id,
        metadata: {
          category: page.category ?? null,
          tasks,
          source: 'env_token',
        } as Prisma.InputJsonValue,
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
    connectedAccounts.push(fbAccount);

    const ig = page.instagram_business_account;
    if (ig?.id && igPlatform) {
      const igAccount = await prisma.socialAccount.upsert({
        where: {
          clientId_platformType_externalAccountId: {
            clientId,
            platformType: PlatformType.INSTAGRAM,
            externalAccountId: String(ig.id),
          },
        },
        update: {
          accountType: SocialAccountType.INSTAGRAM_BUSINESS,
          accountName: String(ig.name || ig.username || `Instagram ${ig.id}`),
          username: ig.username ? String(ig.username) : null,
          profileUrl: ig.username ? `https://www.instagram.com/${ig.username}/` : null,
          avatarUrl: ig.profile_picture_url ?? null,
          encryptedAccessToken: encryptSecret(accessToken),
          encryptedRefreshToken: null,
          tokenExpiresAt: null,
          scopes: PLATFORM_SPECS[PlatformType.INSTAGRAM].requiredScopes as Prisma.InputJsonValue,
          connectionStatus: ConnectionStatus.CONNECTED,
          lastError: null,
          lastSyncedAt: new Date(),
          connectedById: user.id,
          metadata: {
            linkedFacebookPageId: page.id,
            linkedFacebookPageName: page.name,
            followersCount: ig.followers_count ?? null,
            source: 'env_token',
          } as Prisma.InputJsonValue,
        },
        create: {
          clientId,
          platformId: igPlatform.id,
          platformType: PlatformType.INSTAGRAM,
          accountType: SocialAccountType.INSTAGRAM_BUSINESS,
          externalAccountId: String(ig.id),
          accountName: String(ig.name || ig.username || `Instagram ${ig.id}`),
          username: ig.username ? String(ig.username) : null,
          profileUrl: ig.username ? `https://www.instagram.com/${ig.username}/` : null,
          avatarUrl: ig.profile_picture_url ?? null,
          encryptedAccessToken: encryptSecret(accessToken),
          encryptedRefreshToken: null,
          tokenExpiresAt: null,
          scopes: PLATFORM_SPECS[PlatformType.INSTAGRAM].requiredScopes as Prisma.InputJsonValue,
          connectionStatus: ConnectionStatus.CONNECTED,
          lastSyncedAt: new Date(),
          connectedById: user.id,
          metadata: {
            linkedFacebookPageId: page.id,
            linkedFacebookPageName: page.name,
            followersCount: ig.followers_count ?? null,
            source: 'env_token',
          } as Prisma.InputJsonValue,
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
      connectedAccounts.push(igAccount);
    }
  }

  await recordAuditLog({
    userId: user.id,
    clientId,
    action: 'social_account.meta_env_synced',
    resourceType: 'social_account',
    metadata: { count: connectedAccounts.length },
  });

  return {
    connectedAccounts,
    hasInstagramLinked: connectedAccounts.some((a) => a.platformType === PlatformType.INSTAGRAM),
  };
}

=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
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
