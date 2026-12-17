import { Request, Response, NextFunction } from 'express';
import { MediaType } from '@prisma/client';
import { parsePagination, sendPaginated, sendSuccess } from '../../utils/response';
import { BadRequestError } from '../../utils/errors';
import * as service from './media.service';

export async function listFolders(req: Request, res: Response, next: NextFunction) {
  try {
    const clientId = typeof req.query.clientId === 'string' ? req.query.clientId : '';
    if (!clientId) throw new BadRequestError('clientId query parameter is required');
    const folders = await service.listFolders(req.user!, clientId);
    sendSuccess(res, folders);
  } catch (err) {
    next(err);
  }
}

export async function createFolder(req: Request, res: Response, next: NextFunction) {
  try {
    const folder = await service.createFolder(req.user!, req.body);
    sendSuccess(res, folder, 'Folder created', 201);
  } catch (err) {
    next(err);
  }
}

export async function renameFolder(req: Request, res: Response, next: NextFunction) {
  try {
    const folder = await service.renameFolder(
      req.user!,
      String(req.params.folderId),
      req.body.name
    );
    sendSuccess(res, folder, 'Folder renamed');
  } catch (err) {
    next(err);
  }
}

export async function deleteFolder(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deleteFolder(req.user!, String(req.params.folderId));
    sendSuccess(res, null, 'Folder deleted');
  } catch (err) {
    next(err);
  }
}

export async function listAssets(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>);
    const { items, total } = await service.listMediaAssets(req.user!, {
      clientId: typeof req.query.clientId === 'string' ? req.query.clientId : undefined,
      folderId: typeof req.query.folderId === 'string' ? req.query.folderId : undefined,
      mediaType:
        typeof req.query.mediaType === 'string'
          ? (req.query.mediaType.toUpperCase() as MediaType)
          : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      skip,
      limit,
    });
    sendPaginated(res, items, { page, limit, total });
  } catch (err) {
    next(err);
  }
}

export async function uploadAsset(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      throw new BadRequestError('No file uploaded. Provide multipart field "file".');
    }
    const clientId = String(req.body.clientId || '');
    if (!clientId) {
      throw new BadRequestError('clientId field is required');
    }
    let tags: string[] | undefined;
    if (typeof req.body.tags === 'string' && req.body.tags.trim()) {
      tags = req.body.tags.split(',').map((t: string) => t.trim()).filter(Boolean);
    }

    const asset = await service.uploadMediaAsset({
      user: req.user!,
      clientId,
      folderId: req.body.folderId || null,
      displayName: req.body.displayName,
      tags,
      file: req.file,
    });
    sendSuccess(res, asset, 'Media uploaded', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateAsset(req: Request, res: Response, next: NextFunction) {
  try {
    const asset = await service.updateMediaAsset(
      req.user!,
      String(req.params.assetId),
      req.body
    );
    sendSuccess(res, asset, 'Media asset updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteAsset(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deleteMediaAsset(req.user!, String(req.params.assetId));
    sendSuccess(res, null, 'Media asset deleted');
  } catch (err) {
    next(err);
  }
}
