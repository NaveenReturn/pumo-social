import {
  ApprovalStatus,
  ConnectionStatus,
  DestinationStatus,
  PlatformType,
  PostStatus,
  Prisma,
  RoleCode,
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AuthenticatedUser } from '../../types/express';
import { assertClientAccess, getAccessibleClientIds } from '../../middleware/clientScope.middleware';
import { generateRandomToken } from '../../utils/crypto';
import { validatePostForPlatform } from '../../utils/mediaValidation';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../utils/errors';
import { recordAuditLog } from '../../services/audit.service';
<<<<<<< HEAD
import { isRedisEnabled } from '../../config/redis';
import { cancelDestinationJobs, enqueuePublishDestinationJob } from '../../queues';
import { publishPostDirectlyWithoutRedis } from '../../services/platforms/directPublish.service';
=======
import { cancelDestinationJobs, enqueuePublishDestinationJob } from '../../queues';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { submitPostForApproval } from '../approvals/approvals.service';

interface DestinationInput {
  socialAccountId: string;
  customCaption?: string | null;
  customHashtags?: string[] | null;
}

interface MediaInput {
  mediaAssetId: string;
  sortOrder?: number;
  altText?: string | null;
}

async function validateDestinationsAndMedia(params: {
  clientId: string;
  baseCaption: string;
  hashtags?: string[];
  destinations: DestinationInput[];
  media: MediaInput[];
  requireConnectedAccounts: boolean;
}) {
  const uniqueAccountIds = Array.from(new Set(params.destinations.map((d) => d.socialAccountId)));
  const accounts = await prisma.socialAccount.findMany({
    where: {
      id: { in: uniqueAccountIds },
      clientId: params.clientId,
    },
  });

  if (accounts.length !== uniqueAccountIds.length) {
    throw new BadRequestError(
      'One or more selected social accounts do not exist or do not belong to this client'
    );
  }

  if (params.requireConnectedAccounts) {
    const disconnected = accounts.filter((a) => a.connectionStatus !== ConnectionStatus.CONNECTED);
    if (disconnected.length > 0) {
      throw new BadRequestError(
        `Cannot schedule or publish to non-connected account(s): ${disconnected
          .map((d) => `${d.accountName} (${d.connectionStatus})`)
          .join(', ')}`
      );
    }
  }

  const accountMap = new Map(accounts.map((a) => [a.id, a]));

  const mediaIds = params.media.map((m) => m.mediaAssetId);
  const mediaAssets = mediaIds.length
    ? await prisma.mediaAsset.findMany({
        where: { id: { in: mediaIds }, clientId: params.clientId },
      })
    : [];

  if (mediaAssets.length !== new Set(mediaIds).size) {
    throw new BadRequestError('One or more media assets do not belong to this client');
  }

  const assetMap = new Map(mediaAssets.map((a) => [a.id, a]));
  const orderedAssets = params.media
    .slice()
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((m) => assetMap.get(m.mediaAssetId)!);

  // Platform-specific validation for each destination
  const allErrors = [];
  for (const dest of params.destinations) {
    const account = accountMap.get(dest.socialAccountId)!;
    const errors = validatePostForPlatform({
      platform: account.platformType,
      caption: dest.customCaption ?? params.baseCaption,
      hashtags: dest.customHashtags ?? params.hashtags,
      media: orderedAssets,
    });
    allErrors.push(...errors);
  }

  if (allErrors.length > 0) {
    throw new BadRequestError(
      'Post failed platform-specific publishing validation',
      allErrors,
      'PLATFORM_VALIDATION_FAILED'
    );
  }

  return { accountMap, orderedAssets };
}

export async function listPosts(
  user: AuthenticatedUser,
  filters: {
    clientId?: string;
    status?: PostStatus;
    platformType?: PlatformType;
    search?: string;
    from?: string;
    to?: string;
    skip: number;
    limit: number;
  }
) {
  if (filters.clientId) {
    await assertClientAccess(user, filters.clientId);
  }
  const accessibleIds = await getAccessibleClientIds(user);

  const where: Prisma.PostWhereInput = {
    client: { agencyId: user.agencyId },
    ...(filters.clientId
      ? { clientId: filters.clientId }
      : accessibleIds !== null
        ? { clientId: { in: accessibleIds } }
        : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.platformType
      ? { destinations: { some: { platformType: filters.platformType } } }
      : {}),
    ...(filters.search
      ? {
          OR: [
            { title: { contains: filters.search } },
            { baseCaption: { contains: filters.search } },
          ],
        }
      : {}),
    ...(filters.from || filters.to
      ? {
          scheduledAt: {
            ...(filters.from ? { gte: new Date(filters.from) } : {}),
            ...(filters.to ? { lte: new Date(filters.to) } : {}),
          },
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.post.findMany({
      where,
      skip: filters.skip,
      take: filters.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        client: { select: { id: true, clientCode: true, name: true } },
        createdBy: { select: { id: true, firstName: true, lastName: true } },
        destinations: {
          include: {
            socialAccount: {
              select: { id: true, platformType: true, accountName: true, username: true },
            },
          },
        },
        media: {
          include: { mediaAsset: { select: { id: true, url: true, mediaType: true, displayName: true } } },
          orderBy: { sortOrder: 'asc' },
        },
      },
    }),
    prisma.post.count({ where }),
  ]);

  return { items, total };
}

export async function getPostById(user: AuthenticatedUser, postId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      client: { select: { id: true, clientCode: true, name: true, timezone: true, requiresClientApproval: true } },
      createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      media: {
        include: { mediaAsset: true },
        orderBy: { sortOrder: 'asc' },
      },
      destinations: {
        include: {
          socialAccount: {
            select: {
              id: true,
              platformType: true,
              accountType: true,
              accountName: true,
              username: true,
              connectionStatus: true,
            },
          },
          scheduledJobs: {
            orderBy: { createdAt: 'desc' },
            take: 3,
          },
        },
      },
      approvals: {
        orderBy: { createdAt: 'desc' },
        include: {
          requestedBy: { select: { id: true, firstName: true, lastName: true } },
          reviewer: { select: { id: true, firstName: true, lastName: true } },
        },
      },
      publishingLogs: {
        orderBy: { createdAt: 'desc' },
        take: 30,
      },
    },
  });

  if (!post) throw new NotFoundError('Post not found');
  await assertClientAccess(user, post.clientId);
  return post;
}

export async function createPost(
  user: AuthenticatedUser,
  input: {
    clientId: string;
    title?: string;
    baseCaption: string;
    hashtags: string[];
    linkUrl?: string | null;
    timezone?: string;
    scheduledAt?: string | null;
    action: 'draft' | 'submit_for_approval' | 'schedule' | 'publish_now';
    media: MediaInput[];
    destinations: DestinationInput[];
  }
) {
  await assertClientAccess(user, input.clientId);

  const client = await prisma.client.findUnique({ where: { id: input.clientId } });
  if (!client || !client.isActive) {
    throw new BadRequestError('Client is inactive or does not exist');
  }

  // Enforce permission checks for direct schedule/publish actions
  if (input.action === 'schedule' && !user.permissions.includes('posts:schedule') && user.roleCode !== RoleCode.SUPER_ADMIN) {
    throw new ForbiddenError('You do not have permission to schedule posts directly; submit for approval instead.');
  }
  if (input.action === 'publish_now' && !user.permissions.includes('posts:publish') && user.roleCode !== RoleCode.SUPER_ADMIN) {
    throw new ForbiddenError('You do not have permission to publish posts immediately.');
  }

  if (
    (input.action === 'schedule' || input.action === 'publish_now') &&
    client.requiresClientApproval &&
    user.roleCode === RoleCode.CONTENT_CREATOR
  ) {
    throw new ForbiddenError(
      'This client requires approval before scheduling or publishing. Save as draft or submit for approval.'
    );
  }

  const requireConnected = input.action === 'schedule' || input.action === 'publish_now';
  const { accountMap } = await validateDestinationsAndMedia({
    clientId: input.clientId,
    baseCaption: input.baseCaption,
    hashtags: input.hashtags,
    destinations: input.destinations,
    media: input.media,
    requireConnectedAccounts: requireConnected,
  });

  const parsedScheduledAt = input.scheduledAt ? new Date(input.scheduledAt) : null;
  if (input.action === 'schedule' && (!parsedScheduledAt || parsedScheduledAt <= new Date())) {
    throw new BadRequestError('A future scheduledAt timestamp is required when scheduling a post');
  }

  const post = await prisma.post.create({
    data: {
      clientId: input.clientId,
      createdById: user.id,
      updatedById: user.id,
      title: input.title?.trim() || null,
      baseCaption: input.baseCaption,
      hashtags: input.hashtags as Prisma.InputJsonValue,
      linkUrl: input.linkUrl || null,
      timezone: input.timezone || client.timezone || user.timezone || 'UTC',
      scheduledAt: parsedScheduledAt,
      status: PostStatus.DRAFT,
      requiresApproval: client.requiresClientApproval,
      approvalStatus: client.requiresClientApproval
        ? ApprovalStatus.PENDING
        : ApprovalStatus.NOT_REQUIRED,
      media: {
        create: input.media.map((m, idx) => ({
          mediaAssetId: m.mediaAssetId,
          sortOrder: m.sortOrder ?? idx,
          altText: m.altText ?? null,
        })),
      },
      destinations: {
        create: input.destinations.map((d) => {
          const account = accountMap.get(d.socialAccountId)!;
          return {
            socialAccountId: d.socialAccountId,
            platformType: account.platformType,
            customCaption: d.customCaption ?? null,
            customHashtags: (d.customHashtags as Prisma.InputJsonValue) ?? undefined,
            status: DestinationStatus.DRAFT,
            scheduledAt: parsedScheduledAt,
            idempotencyKey: `dest_${generateRandomToken(16)}`,
          };
        }),
      },
    },
    include: { destinations: true },
  });

  await recordAuditLog({
    userId: user.id,
    clientId: input.clientId,
    action: 'post.created',
    resourceType: 'post',
    resourceId: post.id,
    newData: { action: input.action, destinations: post.destinations.length },
  });

  if (input.action === 'submit_for_approval') {
    await submitPostForApproval(user, post.id);
  } else if (input.action === 'schedule' && parsedScheduledAt) {
    await schedulePost(user, post.id, parsedScheduledAt, post.timezone);
  } else if (input.action === 'publish_now') {
    await publishPostNow(user, post.id);
  }

  return getPostById(user, post.id);
}

export async function updatePost(
  user: AuthenticatedUser,
  postId: string,
  input: {
    title?: string | null;
    baseCaption?: string;
    hashtags?: string[];
    linkUrl?: string | null;
    timezone?: string;
    scheduledAt?: string | null;
    media?: MediaInput[];
    destinations?: DestinationInput[];
  }
) {
  const existing = await prisma.post.findUnique({
    where: { id: postId },
    include: { destinations: true, media: true },
  });
  if (!existing) throw new NotFoundError('Post not found');
  await assertClientAccess(user, existing.clientId);

  if (
    existing.status === PostStatus.PUBLISHED ||
    existing.status === PostStatus.PROCESSING
  ) {
    throw new BadRequestError('Cannot edit a post that is currently processing or already published');
  }

  const nextCaption = input.baseCaption ?? existing.baseCaption;
  const nextHashtags = input.hashtags ?? ((existing.hashtags as string[]) || []);
  const nextDestinations: DestinationInput[] =
    input.destinations ??
    existing.destinations.map((d) => ({
      socialAccountId: d.socialAccountId,
      customCaption: d.customCaption,
      customHashtags: d.customHashtags as string[] | null,
    }));
  const nextMedia: MediaInput[] =
    input.media ??
    existing.media.map((m) => ({
      mediaAssetId: m.mediaAssetId,
      sortOrder: m.sortOrder,
      altText: m.altText,
    }));

  const { accountMap } = await validateDestinationsAndMedia({
    clientId: existing.clientId,
    baseCaption: nextCaption,
    hashtags: nextHashtags,
    destinations: nextDestinations,
    media: nextMedia,
    requireConnectedAccounts: existing.status === PostStatus.SCHEDULED,
  });

  // If currently scheduled and destinations are being replaced, cancel prior BullMQ jobs first
  const wasScheduled = existing.status === PostStatus.SCHEDULED;
  if (wasScheduled && input.destinations) {
    for (const dest of existing.destinations) {
      await cancelDestinationJobs(dest.id);
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.post.update({
      where: { id: postId },
      data: {
        updatedById: user.id,
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.baseCaption !== undefined ? { baseCaption: input.baseCaption } : {}),
        ...(input.hashtags !== undefined ? { hashtags: input.hashtags as Prisma.InputJsonValue } : {}),
        ...(input.linkUrl !== undefined ? { linkUrl: input.linkUrl || null } : {}),
        ...(input.timezone !== undefined ? { timezone: input.timezone } : {}),
        ...(input.scheduledAt !== undefined
          ? { scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null }
          : {}),
      },
    });

    if (input.media) {
      await tx.postMedia.deleteMany({ where: { postId } });
      if (input.media.length > 0) {
        await tx.postMedia.createMany({
          data: input.media.map((m, idx) => ({
            postId,
            mediaAssetId: m.mediaAssetId,
            sortOrder: m.sortOrder ?? idx,
            altText: m.altText ?? null,
          })),
        });
      }
    }

    if (input.destinations) {
      await tx.postDestination.deleteMany({
        where: { postId, status: { not: DestinationStatus.PUBLISHED } },
      });
      for (const dest of input.destinations) {
        const account = accountMap.get(dest.socialAccountId)!;
        const alreadyPublished = existing.destinations.some(
          (d) => d.socialAccountId === dest.socialAccountId && d.status === DestinationStatus.PUBLISHED
        );
        if (alreadyPublished) continue;

        await tx.postDestination.create({
          data: {
            postId,
            socialAccountId: dest.socialAccountId,
            platformType: account.platformType,
            customCaption: dest.customCaption ?? null,
            customHashtags: (dest.customHashtags as Prisma.InputJsonValue) ?? undefined,
            status: wasScheduled ? DestinationStatus.SCHEDULED : DestinationStatus.DRAFT,
            scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : existing.scheduledAt,
            idempotencyKey: `dest_${generateRandomToken(16)}`,
          },
        });
      }
    }
  });

  // Re-enqueue BullMQ jobs if post was scheduled and destinations changed
  const updatedPost = await prisma.post.findUnique({
    where: { id: postId },
    include: { destinations: true },
  });
  if (wasScheduled && updatedPost && updatedPost.scheduledAt && input.destinations) {
    for (const dest of updatedPost.destinations) {
      if (dest.status === DestinationStatus.SCHEDULED) {
        await enqueuePublishDestinationJob({
          postId: updatedPost.id,
          postDestinationId: dest.id,
          clientId: updatedPost.clientId,
          idempotencyKey: dest.idempotencyKey,
          scheduledFor: updatedPost.scheduledAt,
        });
      }
    }
  }

  await recordAuditLog({
    userId: user.id,
    clientId: existing.clientId,
    action: 'post.updated',
    resourceType: 'post',
    resourceId: postId,
  });

  return getPostById(user, postId);
}

export async function schedulePost(
  user: AuthenticatedUser,
  postId: string,
  scheduledFor: Date,
  timezone?: string
) {
  if (scheduledFor <= new Date()) {
    throw new BadRequestError('Scheduled time must be in the future');
  }

  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      client: true,
      destinations: { include: { socialAccount: true } },
    },
  });
  if (!post) throw new NotFoundError('Post not found');
  await assertClientAccess(user, post.clientId);

  if (
    post.requiresApproval &&
    post.approvalStatus !== ApprovalStatus.APPROVED &&
    user.roleCode !== RoleCode.SUPER_ADMIN &&
    user.roleCode !== RoleCode.AGENCY_ADMIN
  ) {
    throw new ForbiddenError('Post must be approved before it can be scheduled');
  }

  const targetDestinations = post.destinations.filter(
    (d) => d.status !== DestinationStatus.PUBLISHED
  );
  if (targetDestinations.length === 0) {
    throw new BadRequestError('No eligible unpublished destinations to schedule');
  }

  const disconnected = targetDestinations.filter(
    (d) => d.socialAccount.connectionStatus !== ConnectionStatus.CONNECTED
  );
  if (disconnected.length > 0) {
    throw new BadRequestError(
      `Cannot schedule because account(s) are not connected: ${disconnected
        .map((d) => d.socialAccount.accountName)
        .join(', ')}`
    );
  }

  await prisma.$transaction([
    prisma.post.update({
      where: { id: postId },
      data: {
        status: PostStatus.SCHEDULED,
        scheduledAt: scheduledFor,
        ...(timezone ? { timezone } : {}),
        updatedById: user.id,
      },
    }),
    prisma.postDestination.updateMany({
      where: { id: { in: targetDestinations.map((d) => d.id) } },
      data: {
        status: DestinationStatus.SCHEDULED,
        scheduledAt: scheduledFor,
        lastError: null,
      },
    }),
  ]);

  for (const dest of targetDestinations) {
    await enqueuePublishDestinationJob({
      postId: post.id,
      postDestinationId: dest.id,
      clientId: post.clientId,
      idempotencyKey: dest.idempotencyKey,
      scheduledFor,
    });
  }

  await recordAuditLog({
    userId: user.id,
    clientId: post.clientId,
    action: 'post.scheduled',
    resourceType: 'post',
    resourceId: post.id,
    newData: { scheduledAt: scheduledFor.toISOString(), destinations: targetDestinations.length },
  });

  return getPostById(user, postId);
}

export async function publishPostNow(user: AuthenticatedUser, postId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      destinations: { include: { socialAccount: true } },
    },
  });
  if (!post) throw new NotFoundError('Post not found');
  await assertClientAccess(user, post.clientId);

  if (
    post.requiresApproval &&
    post.approvalStatus !== ApprovalStatus.APPROVED &&
    user.roleCode !== RoleCode.SUPER_ADMIN &&
    user.roleCode !== RoleCode.AGENCY_ADMIN
  ) {
    throw new ForbiddenError('Post must be approved before publishing');
  }

  const targetDestinations = post.destinations.filter(
    (d) => d.status !== DestinationStatus.PUBLISHED && d.status !== DestinationStatus.PROCESSING
  );
  if (targetDestinations.length === 0) {
    throw new BadRequestError('All destinations for this post are already published or processing');
  }

  const disconnected = targetDestinations.filter(
    (d) => d.socialAccount.connectionStatus !== ConnectionStatus.CONNECTED
  );
  if (disconnected.length > 0) {
    throw new BadRequestError(
      `Account(s) not connected: ${disconnected.map((d) => d.socialAccount.accountName).join(', ')}`
    );
  }

  const now = new Date();
  await prisma.$transaction([
    prisma.post.update({
      where: { id: postId },
      data: { status: PostStatus.SCHEDULED, scheduledAt: now, updatedById: user.id },
    }),
    prisma.postDestination.updateMany({
      where: { id: { in: targetDestinations.map((d) => d.id) } },
      data: { status: DestinationStatus.SCHEDULED, scheduledAt: now, lastError: null },
    }),
  ]);

<<<<<<< HEAD
  // [Redis disabled] Direct publishing mode: skip BullMQ queue and publish immediately to Facebook
  if (!isRedisEnabled) {
    const directResult = await publishPostDirectlyWithoutRedis(post.id);

    await recordAuditLog({
      userId: user.id,
      clientId: post.clientId,
      action: 'post.published_directly',
      resourceType: 'post',
      resourceId: post.id,
      newData: directResult,
    });

    if (directResult.publishedCount === 0 && directResult.errors.length > 0) {
      throw new BadRequestError(
        `Direct publish failed: ${directResult.errors.join(' | ')}`
      );
    }

    return getPostById(user, postId);
  }

=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  for (const dest of targetDestinations) {
    await enqueuePublishDestinationJob({
      postId: post.id,
      postDestinationId: dest.id,
      clientId: post.clientId,
      idempotencyKey: dest.idempotencyKey,
      scheduledFor: now,
    });
  }

  await recordAuditLog({
    userId: user.id,
    clientId: post.clientId,
    action: 'post.publish_now_triggered',
    resourceType: 'post',
    resourceId: post.id,
  });

  return getPostById(user, postId);
}

export async function cancelScheduledPost(user: AuthenticatedUser, postId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { destinations: true },
  });
  if (!post) throw new NotFoundError('Post not found');
  await assertClientAccess(user, post.clientId);

  if (post.status === PostStatus.PUBLISHED) {
    throw new BadRequestError('Published posts cannot be cancelled');
  }

  for (const dest of post.destinations) {
    if (dest.status !== DestinationStatus.PUBLISHED) {
      await cancelDestinationJobs(dest.id);
    }
  }

  await prisma.$transaction([
    prisma.postDestination.updateMany({
      where: { postId, status: { not: DestinationStatus.PUBLISHED } },
      data: { status: DestinationStatus.CANCELLED },
    }),
    prisma.post.update({
      where: { id: postId },
      data: { status: PostStatus.CANCELLED, updatedById: user.id },
    }),
  ]);

  await recordAuditLog({
    userId: user.id,
    clientId: post.clientId,
    action: 'post.cancelled',
    resourceType: 'post',
    resourceId: post.id,
  });

  return getPostById(user, postId);
}

export async function retryFailedDestinations(user: AuthenticatedUser, postId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { destinations: { include: { socialAccount: true } } },
  });
  if (!post) throw new NotFoundError('Post not found');
  await assertClientAccess(user, post.clientId);

  const failed = post.destinations.filter((d) => d.status === DestinationStatus.FAILED);
  if (failed.length === 0) {
    throw new BadRequestError('This post has no failed destinations to retry');
  }

  const now = new Date();
  await prisma.$transaction([
    prisma.post.update({
      where: { id: postId },
      data: { status: PostStatus.SCHEDULED, updatedById: user.id },
    }),
    prisma.postDestination.updateMany({
      where: { id: { in: failed.map((f) => f.id) } },
      data: { status: DestinationStatus.SCHEDULED, lastError: null, lastErrorCode: null },
    }),
  ]);

  for (const dest of failed) {
    await enqueuePublishDestinationJob({
      postId: post.id,
      postDestinationId: dest.id,
      clientId: post.clientId,
      idempotencyKey: dest.idempotencyKey,
      scheduledFor: now,
    });
  }

  await recordAuditLog({
    userId: user.id,
    clientId: post.clientId,
    action: 'post.retry_failed',
    resourceType: 'post',
    resourceId: post.id,
    newData: { retriedDestinations: failed.map((f) => f.id) },
  });

  return getPostById(user, postId);
}

export async function deletePost(user: AuthenticatedUser, postId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { destinations: true },
  });
  if (!post) throw new NotFoundError('Post not found');
  await assertClientAccess(user, post.clientId);

  for (const dest of post.destinations) {
    await cancelDestinationJobs(dest.id);
  }

  await prisma.post.delete({ where: { id: postId } });

  await recordAuditLog({
    userId: user.id,
    clientId: post.clientId,
    action: 'post.deleted',
    resourceType: 'post',
    resourceId: postId,
  });
}

export async function getPostLogs(user: AuthenticatedUser, postId: string) {
  const post = await prisma.post.findUnique({ where: { id: postId }, select: { clientId: true } });
  if (!post) throw new NotFoundError('Post not found');
  await assertClientAccess(user, post.clientId);

  return prisma.publishingLog.findMany({
    where: { postId },
    orderBy: { createdAt: 'desc' },
    include: {
      socialAccount: { select: { id: true, platformType: true, accountName: true } },
    },
  });
}
