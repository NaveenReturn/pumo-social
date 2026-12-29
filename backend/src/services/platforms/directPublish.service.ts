import fs from 'fs';
import path from 'path';
import {
  DestinationStatus,
  MediaType,
  PlatformType,
  PostStatus,
  Prisma,
  PublishingLogStatus,
} from '@prisma/client';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { decryptSecret } from '../../utils/crypto';
import { composeFullCaption } from '../../utils/mediaValidation';
import { getPlatformService, PublishResult } from './index';

async function publishFacebookWithLocalMediaFallback(params: {
  pageId: string;
  accessToken: string;
  caption: string;
  linkUrl?: string | null;
  media: Array<{
    url: string;
    storageKey: string;
    mimeType: string;
    mediaType: MediaType;
    originalName: string;
    fileSizeBytes: number;
    altText?: string | null;
  }>;
}): Promise<PublishResult> {
  const graphBase = `https://graph.facebook.com/${env.META_GRAPH_API_VERSION}`;
  const firstMedia = params.media[0];
  const isLocalFile =
    env.STORAGE_PROVIDER === 'local' &&
    Boolean(firstMedia?.storageKey) &&
    /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(firstMedia?.url || '');

  // If local media is attached, upload the file buffer directly via multipart/form-data
  // because Meta Graph API cannot download images/videos from http://localhost.
  if (firstMedia && isLocalFile) {
    const absPath = path.resolve(process.cwd(), env.LOCAL_UPLOAD_DIR, firstMedia.storageKey);
    if (fs.existsSync(absPath)) {
      const buffer = fs.readFileSync(absPath);
      const blob = new Blob([new Uint8Array(buffer)], { type: firstMedia.mimeType });
      const form = new FormData();
      form.append('source', blob, firstMedia.originalName || 'upload');
      form.append('access_token', params.accessToken);

      if (firstMedia.mediaType === MediaType.VIDEO) {
        if (params.caption) form.append('description', params.caption);
        const res = await fetch(`${graphBase}/${encodeURIComponent(params.pageId)}/videos`, {
          method: 'POST',
          body: form,
        });
        const json = (await res.json().catch(() => ({}))) as Record<string, any>;
        if (!res.ok || json.error) {
          throw new Error(json.error?.message || `Meta Graph API returned HTTP ${res.status}`);
        }
        const id = String(json.id);
        return {
          externalPostId: id,
          externalPostUrl: `https://www.facebook.com/${params.pageId}/videos/${id}`,
          rawResponse: json,
        };
      }

      if (params.caption) form.append('caption', params.caption);
      form.append('published', 'true');
      const res = await fetch(`${graphBase}/${encodeURIComponent(params.pageId)}/photos`, {
        method: 'POST',
        body: form,
      });
      const json = (await res.json().catch(() => ({}))) as Record<string, any>;
      if (!res.ok || json.error) {
        throw new Error(json.error?.message || `Meta Graph API returned HTTP ${res.status}`);
      }
      const postId = String(json.post_id || json.id);
      return {
        externalPostId: postId,
        externalPostUrl: `https://www.facebook.com/${postId}`,
        rawResponse: json,
      };
    }
  }

  // Otherwise use standard platform service (text/link or public URL media)
  const fbService = getPlatformService(PlatformType.FACEBOOK);
  return fbService.publish({
    externalAccountId: params.pageId,
    accessToken: params.accessToken,
    caption: params.caption,
    linkUrl: params.linkUrl,
    media: params.media.map((m) => ({
      url: m.url,
      mimeType: m.mimeType,
      mediaType: m.mediaType,
      altText: m.altText ?? null,
      fileSizeBytes: m.fileSizeBytes,
    })),
    idempotencyKey: `direct_${Date.now()}`,
  });
}

export async function publishPostDirectlyWithoutRedis(postId: string): Promise<{
  publishedCount: number;
  failedCount: number;
  errors: string[];
}> {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      media: {
        include: { mediaAsset: true },
        orderBy: { sortOrder: 'asc' },
      },
      destinations: {
        include: { socialAccount: true },
      },
    },
  });

  if (!post) {
    throw new Error('Post not found for direct publishing');
  }

  const targetDestinations = post.destinations.filter(
    (d) => d.status !== DestinationStatus.PUBLISHED && d.status !== DestinationStatus.CANCELLED
  );

  let publishedCount = 0;
  let failedCount = 0;
  const errors: string[] = [];

  for (const dest of targetDestinations) {
    const startedAt = Date.now();
    try {
      await prisma.postDestination.update({
        where: { id: dest.id },
        data: { status: DestinationStatus.PROCESSING, lastError: null },
      });

      const accessToken = decryptSecret(dest.socialAccount.encryptedAccessToken);
      const caption = composeFullCaption(
        dest.customCaption ?? post.baseCaption,
        (dest.customHashtags as string[] | null) ?? ((post.hashtags as string[]) || [])
      );

      let result: PublishResult;
      if (dest.platformType === PlatformType.FACEBOOK) {
        result = await publishFacebookWithLocalMediaFallback({
          pageId: dest.socialAccount.externalAccountId,
          accessToken,
          caption,
          linkUrl: post.linkUrl,
          media: post.media.map((m) => ({
            url: m.mediaAsset.url,
            storageKey: m.mediaAsset.storageKey,
            mimeType: m.mediaAsset.mimeType,
            mediaType: m.mediaAsset.mediaType,
            originalName: m.mediaAsset.originalName,
            fileSizeBytes: m.mediaAsset.fileSizeBytes,
            altText: m.altText,
          })),
        });
      } else {
        const svc = getPlatformService(dest.platformType);
        result = await svc.publish({
          externalAccountId: dest.socialAccount.externalAccountId,
          accessToken,
          caption,
          linkUrl: post.linkUrl,
          media: post.media.map((m) => ({
            url: m.mediaAsset.url,
            mimeType: m.mediaAsset.mimeType,
            mediaType: m.mediaAsset.mediaType,
            altText: m.altText,
            fileSizeBytes: m.mediaAsset.fileSizeBytes,
          })),
          idempotencyKey: dest.idempotencyKey,
        });
      }

      const now = new Date();
      await prisma.$transaction([
        prisma.postDestination.update({
          where: { id: dest.id },
          data: {
            status: DestinationStatus.PUBLISHED,
            publishedAt: now,
            externalPostId: result.externalPostId,
            externalPostUrl: result.externalPostUrl ?? null,
            lastError: null,
          },
        }),
        prisma.publishingLog.create({
          data: {
            postId: post.id,
            postDestinationId: dest.id,
            socialAccountId: dest.socialAccountId,
            attemptNumber: 1,
            status: PublishingLogStatus.SUCCEEDED,
            message: `Directly published to ${dest.platformType} (${dest.socialAccount.accountName})`,
            responseMeta: (result.rawResponse ?? {}) as Prisma.InputJsonValue,
            durationMs: Date.now() - startedAt,
          },
        }),
      ]);

      publishedCount++;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Direct publishing failed';
      failedCount++;
      errors.push(`${dest.socialAccount.accountName}: ${message}`);

      await prisma.$transaction([
        prisma.postDestination.update({
          where: { id: dest.id },
          data: {
            status: DestinationStatus.FAILED,
            lastError: message,
          },
        }),
        prisma.publishingLog.create({
          data: {
            postId: post.id,
            postDestinationId: dest.id,
            socialAccountId: dest.socialAccountId,
            attemptNumber: 1,
            status: PublishingLogStatus.FAILED,
            message,
            durationMs: Date.now() - startedAt,
          },
        }),
      ]);
    }
  }

  // Recompute aggregate Post status
  const refreshedDests = await prisma.postDestination.findMany({
    where: { postId: post.id },
    select: { status: true },
  });
  const allPublished = refreshedDests.every((d) => d.status === DestinationStatus.PUBLISHED);
  const somePublished = refreshedDests.some((d) => d.status === DestinationStatus.PUBLISHED);

  const nextPostStatus = allPublished
    ? PostStatus.PUBLISHED
    : somePublished
      ? PostStatus.PARTIALLY_PUBLISHED
      : PostStatus.FAILED;

  await prisma.post.update({
    where: { id: post.id },
    data: {
      status: nextPostStatus,
      ...(somePublished ? { publishedAt: new Date() } : {}),
    },
  });

  return { publishedCount, failedCount, errors };
}
