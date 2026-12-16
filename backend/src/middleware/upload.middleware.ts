import multer from 'multer';
import { env } from '../config/env';
import { BadRequestError } from '../utils/errors';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/quicktime',
]);

const maxBytes = Math.max(env.MAX_IMAGE_SIZE_MB, env.MAX_VIDEO_SIZE_MB) * 1024 * 1024;

export const mediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxBytes,
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(
        new BadRequestError(
          `Unsupported file type: ${file.mimetype}. Allowed: ${Array.from(ALLOWED_MIME_TYPES).join(', ')}`
        )
      );
      return;
    }
    cb(null, true);
  },
});
