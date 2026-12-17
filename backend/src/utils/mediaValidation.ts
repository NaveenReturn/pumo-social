import { MediaType, PlatformType } from '@prisma/client';
import { PLATFORM_SPECS } from '../config/platforms';

export interface MediaAssetInput {
  id: string;
  displayName: string;
  mimeType: string;
  mediaType: MediaType;
  fileSizeBytes: number;
  url: string;
}

export interface PlatformValidationError {
  platform: PlatformType;
  field: string;
  message: string;
}

export function composeFullCaption(caption: string, hashtags?: string[] | null): string {
  const trimmed = (caption || '').trim();
  if (!hashtags || hashtags.length === 0) return trimmed;
  const normalizedTags = hashtags
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`));
  if (normalizedTags.length === 0) return trimmed;
  return trimmed ? `${trimmed}\n\n${normalizedTags.join(' ')}` : normalizedTags.join(' ');
}

export function validatePostForPlatform(params: {
  platform: PlatformType;
  caption: string;
  hashtags?: string[] | null;
  media: MediaAssetInput[];
}): PlatformValidationError[] {
  const errors: PlatformValidationError[] = [];
  const spec = PLATFORM_SPECS[params.platform];
  const fullCaption = composeFullCaption(params.caption, params.hashtags);

  if (fullCaption.length > spec.maxCaptionLength) {
    errors.push({
      platform: params.platform,
      field: 'caption',
      message: `${spec.displayName} caption exceeds maximum length of ${spec.maxCaptionLength} characters (got ${fullCaption.length}).`,
    });
  }

  const hashtagCount = (fullCaption.match(/#[\p{L}\p{N}_]+/gu) || []).length;
  if (hashtagCount > spec.maxHashtags) {
    errors.push({
      platform: params.platform,
      field: 'hashtags',
      message: `${spec.displayName} supports at most ${spec.maxHashtags} hashtags (got ${hashtagCount}).`,
    });
  }

  if (!spec.allowsTextOnly && params.media.length === 0) {
    errors.push({
      platform: params.platform,
      field: 'media',
      message: `${spec.displayName} requires at least one image or video asset; text-only posts are not supported by the official API.`,
    });
  }

  const images = params.media.filter((m) => m.mediaType === MediaType.IMAGE);
  const videos = params.media.filter((m) => m.mediaType === MediaType.VIDEO);

  if (images.length > spec.maxImagesPerPost) {
    errors.push({
      platform: params.platform,
      field: 'media',
      message: `${spec.displayName} allows up to ${spec.maxImagesPerPost} images per post (got ${images.length}).`,
    });
  }

  if (videos.length > spec.maxVideosPerPost) {
    errors.push({
      platform: params.platform,
      field: 'media',
      message: `${spec.displayName} allows up to ${spec.maxVideosPerPost} video per post (got ${videos.length}).`,
    });
  }

  if (params.platform === PlatformType.LINKEDIN && images.length > 0 && videos.length > 0) {
    errors.push({
      platform: params.platform,
      field: 'media',
      message: 'LinkedIn Posts API does not support mixing images and videos in a single post.',
    });
  }

  for (const item of params.media) {
    if (item.mediaType === MediaType.IMAGE) {
      if (!spec.allowedImageMimeTypes.includes(item.mimeType)) {
        errors.push({
          platform: params.platform,
          field: 'media',
          message: `Image "${item.displayName}" (${item.mimeType}) is not supported on ${spec.displayName}. Allowed: ${spec.allowedImageMimeTypes.join(', ')}.`,
        });
      }
      if (item.fileSizeBytes > spec.maxImageSizeBytes) {
        errors.push({
          platform: params.platform,
          field: 'media',
          message: `Image "${item.displayName}" exceeds ${Math.round(spec.maxImageSizeBytes / (1024 * 1024))}MB limit for ${spec.displayName}.`,
        });
      }
    } else if (item.mediaType === MediaType.VIDEO) {
      if (!spec.allowedVideoMimeTypes.includes(item.mimeType)) {
        errors.push({
          platform: params.platform,
          field: 'media',
          message: `Video "${item.displayName}" (${item.mimeType}) is not supported on ${spec.displayName}. Allowed: ${spec.allowedVideoMimeTypes.join(', ')}.`,
        });
      }
      if (item.fileSizeBytes > spec.maxVideoSizeBytes) {
        errors.push({
          platform: params.platform,
          field: 'media',
          message: `Video "${item.displayName}" exceeds ${Math.round(spec.maxVideoSizeBytes / (1024 * 1024))}MB limit for ${spec.displayName}.`,
        });
      }
    }
  }

  if (!fullCaption && params.media.length === 0) {
    errors.push({
      platform: params.platform,
      field: 'caption',
      message: 'Post must contain a caption or at least one media asset.',
    });
  }

  return errors;
}
