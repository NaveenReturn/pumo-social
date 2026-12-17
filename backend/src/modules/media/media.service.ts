import path from 'path';
import { MediaType, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import { AuthenticatedUser } from '../../types/express';
import { assertClientAccess, getAccessibleClientIds } from '../../middleware/clientScope.middleware';
import { getStorageProvider } from '../../services/storage';
import { generateRandomToken } from '../../utils/crypto';
import { BadRequestError, ConflictError, NotFoundError } from '../../utils/errors';
import { recordAuditLog } from '../../services/audit.service';

export async function listFolders(user: AuthenticatedUser, clientId: string) {
  await assertClientAccess(user, clientId);
  return prisma.mediaFolder.findMany({
    where: { clientId },
    orderBy: { name: 'asc' },
    include: { _count: { select: { assets: true, children: true } } },
  });
}

export async function createFolder(
  user: AuthenticatedUser,
  data: { clientId: string; parentId?: string | null; name: string }
) {
  await assertClientAccess(user, data.clientId);
  return prisma.mediaFolder.create({
    data: {
      clientId: data.clientId,
      parentId: data.parentId ?? null,
      name: data.name.trim(),
      createdById: user.id,
    },
  });
}

export async function renameFolder(user: AuthenticatedUser, folderId: string, name: string) {
  const folder = await prisma.mediaFolder.findUnique({ where: { id: folderId } });
  if (!folder) throw new NotFoundError('Folder not found');
  await assertClientAccess(user, folder.clientId);

  return prisma.mediaFolder.update({
    where: { id: folderId },
    data: { name: name.trim() },
  });
}

export async function deleteFolder(user: AuthenticatedUser, folderId: string) {
  const folder = await prisma.mediaFolder.findUnique({ where: { id: folderId } });
  if (!folder) throw new NotFoundError('Folder not found');
  await assertClientAccess(user, folder.clientId);

  // Move child assets to root (folderId = null) automatically via onDelete: SetNull
  await prisma.mediaFolder.delete({ where: { id: folderId } });
}

export async function listMediaAssets(
  user: AuthenticatedUser,
  filters: {
    clientId?: string;
    folderId?: string;
    mediaType?: MediaType;
    search?: string;
    skip: number;
    limit: number;
  }
) {
  if (filters.clientId) {
    await assertClientAccess(user, filters.clientId);
  }
  const accessibleIds = await getAccessibleClientIds(user);

  const where: Prisma.MediaAssetWhereInput = {
    client: { agencyId: user.agencyId },
    ...(filters.clientId
      ? { clientId: filters.clientId }
      : accessibleIds !== null
        ? { clientId: { in: accessibleIds } }
        : {}),
    ...(filters.folderId !== undefined
      ? { folderId: filters.folderId === 'root' ? null : filters.folderId }
      : {}),
    ...(filters.mediaType ? { mediaType: filters.mediaType } : {}),
    ...(filters.search
      ? {
          OR: [
            { displayName: { contains: filters.search } },
            { originalName: { contains: filters.search } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.mediaAsset.findMany({
      where,
      skip: filters.skip,
      take: filters.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        folder: { select: { id: true, name: true } },
        client: { select: { id: true, clientCode: true, name: true } },
      },
    }),
    prisma.mediaAsset.count({ where }),
  ]);

  return { items, total };
}

export async function uploadMediaAsset(params: {
  user: AuthenticatedUser;
  clientId: string;
  folderId?: string | null;
  displayName?: string;
  tags?: string[];
  file: Express.Multer.File;
}) {
  await assertClientAccess(params.user, params.clientId);

  const isVideo = params.file.mimetype.startsWith('video/');
  const mediaType = isVideo ? MediaType.VIDEO : MediaType.IMAGE;

  const maxLimitBytes =
    (isVideo ? env.MAX_VIDEO_SIZE_MB : env.MAX_IMAGE_SIZE_MB) * 1024 * 1024;
  if (params.file.size > maxLimitBytes) {
    throw new BadRequestError(
      `File exceeds maximum ${isVideo ? 'video' : 'image'} upload size of ${
        isVideo ? env.MAX_VIDEO_SIZE_MB : env.MAX_IMAGE_SIZE_MB
      }MB.`
    );
  }

  if (params.folderId) {
    const folder = await prisma.mediaFolder.findUnique({ where: { id: params.folderId } });
    if (!folder || folder.clientId !== params.clientId) {
      throw new NotFoundError('Target folder not found for this client');
    }
  }

  const ext = path.extname(params.file.originalname).toLowerCase() || (isVideo ? '.mp4' : '.jpg');
  const storageKey = `clients/${params.clientId}/${Date.now()}-${generateRandomToken(8)}${ext}`;

  const storage = getStorageProvider();
  const stored = await storage.upload({
    buffer: params.file.buffer,
    key: storageKey,
    mimeType: params.file.mimetype,
    originalName: params.file.originalname,
  });

  const asset = await prisma.mediaAsset.create({
    data: {
      clientId: params.clientId,
      folderId: params.folderId ?? null,
      uploadedById: params.user.id,
      originalName: params.file.originalname,
      displayName: (params.displayName || params.file.originalname).trim(),
      storageProvider: stored.provider,
      storageKey: stored.key,
      url: stored.url,
      mimeType: params.file.mimetype,
      mediaType,
      fileSizeBytes: params.file.size,
      tags: (params.tags as Prisma.InputJsonValue) ?? undefined,
    },
  });

  await recordAuditLog({
    userId: params.user.id,
    clientId: params.clientId,
    action: 'media.uploaded',
    resourceType: 'media_asset',
    resourceId: asset.id,
    newData: { displayName: asset.displayName, mediaType, fileSizeBytes: asset.fileSizeBytes },
  });

  return asset;
}

export async function updateMediaAsset(
  user: AuthenticatedUser,
  assetId: string,
  data: { displayName?: string; folderId?: string | null; tags?: string[] }
) {
  const asset = await prisma.mediaAsset.findUnique({ where: { id: assetId } });
  if (!asset) throw new NotFoundError('Media asset not found');
  await assertClientAccess(user, asset.clientId);

  if (data.folderId) {
    const folder = await prisma.mediaFolder.findUnique({ where: { id: data.folderId } });
    if (!folder || folder.clientId !== asset.clientId) {
      throw new NotFoundError('Target folder not found for this client');
    }
  }

  return prisma.mediaAsset.update({
    where: { id: assetId },
    data: {
      ...(data.displayName !== undefined ? { displayName: data.displayName.trim() } : {}),
      ...(data.folderId !== undefined ? { folderId: data.folderId } : {}),
      ...(data.tags !== undefined ? { tags: data.tags as Prisma.InputJsonValue } : {}),
    },
  });
}

export async function deleteMediaAsset(user: AuthenticatedUser, assetId: string) {
  const asset = await prisma.mediaAsset.findUnique({
    where: { id: assetId },
    include: {
      postMedia: {
        include: { post: { select: { id: true, status: true } } },
      },
    },
  });
  if (!asset) throw new NotFoundError('Media asset not found');
  await assertClientAccess(user, asset.clientId);

  const attachedToActivePost = asset.postMedia.some(
    (pm) => pm.post.status === 'SCHEDULED' || pm.post.status === 'PROCESSING'
  );
  if (attachedToActivePost) {
    throw new ConflictError('Cannot delete media asset currently attached to a scheduled or processing post');
  }

  await prisma.postMedia.deleteMany({ where: { mediaAssetId: assetId } });
  await prisma.mediaAsset.delete({ where: { id: assetId } });

  const storage = getStorageProvider();
  await storage.delete(asset.storageKey);

  await recordAuditLog({
    userId: user.id,
    clientId: asset.clientId,
    action: 'media.deleted',
    resourceType: 'media_asset',
    resourceId: assetId,
  });
}
