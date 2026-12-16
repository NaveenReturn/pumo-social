import { PlatformType } from '@prisma/client';
import { env } from './env';

export interface PlatformRuleSpec {
  code: PlatformType;
  displayName: string;
  apiVersion: string;
  maxCaptionLength: number;
  maxHashtags: number;
  allowsTextOnly: boolean;
  allowsLinksInCaption: boolean;
  maxImagesPerPost: number;
  maxVideosPerPost: number;
  maxImageSizeBytes: number;
  maxVideoSizeBytes: number;
  allowedImageMimeTypes: string[];
  allowedVideoMimeTypes: string[];
  requiredScopes: string[];
  eligibilityNotes: string;
  appReviewNotes: string;
}

export const PLATFORM_SPECS: Record<PlatformType, PlatformRuleSpec> = {
  [PlatformType.FACEBOOK]: {
    code: PlatformType.FACEBOOK,
    displayName: 'Facebook Pages',
    apiVersion: env.META_GRAPH_API_VERSION,
    maxCaptionLength: 63206,
    maxHashtags: 30,
    allowsTextOnly: true,
    allowsLinksInCaption: true,
    maxImagesPerPost: 10,
    maxVideosPerPost: 1,
    maxImageSizeBytes: 10 * 1024 * 1024,
    maxVideoSizeBytes: 200 * 1024 * 1024,
    allowedImageMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    allowedVideoMimeTypes: ['video/mp4', 'video/quicktime'],
    requiredScopes: [
      'pages_show_list',
      'pages_read_engagement',
      'pages_manage_posts',
      'read_insights',
    ],
    eligibilityNotes:
      'Only Facebook Pages (not personal profiles) are supported. Authenticating user must have CREATE_CONTENT or MANAGE task on the Page. Uses Page Access Tokens derived from long-lived User Access Token.',
    appReviewNotes:
      'Requires Meta App Review for Advanced Access to publish to external client Pages beyond App Admins/Developers/Testers.',
  },
  [PlatformType.INSTAGRAM]: {
    code: PlatformType.INSTAGRAM,
    displayName: 'Instagram Professional',
    apiVersion: env.META_GRAPH_API_VERSION,
    maxCaptionLength: 2200,
    maxHashtags: 30,
    allowsTextOnly: false,
    allowsLinksInCaption: false,
    maxImagesPerPost: 10,
    maxVideosPerPost: 1,
    maxImageSizeBytes: 8 * 1024 * 1024,
    maxVideoSizeBytes: 100 * 1024 * 1024,
    allowedImageMimeTypes: ['image/jpeg', 'image/png'],
    allowedVideoMimeTypes: ['video/mp4', 'video/quicktime'],
    requiredScopes: [
      'pages_show_list',
      'pages_read_engagement',
      'instagram_basic',
      'instagram_content_publish',
      'instagram_manage_insights',
    ],
    eligibilityNotes:
      'Only Instagram Professional (Business or Creator) accounts linked to a Facebook Page are supported. Personal accounts are rejected by Meta. Text-only posts are not supported; at least one publicly reachable HTTPS media asset is required.',
    appReviewNotes:
      'Requires Meta App Review for Advanced Access on instagram_content_publish and instagram_manage_insights. Enforces rolling 24h content publishing quota checked via /{ig-user-id}/content_publishing_limit.',
  },
  [PlatformType.LINKEDIN]: {
    code: PlatformType.LINKEDIN,
    displayName: 'LinkedIn Pages',
    apiVersion: env.LINKEDIN_API_VERSION,
    maxCaptionLength: 3000,
    maxHashtags: 30,
    allowsTextOnly: true,
    allowsLinksInCaption: true,
    maxImagesPerPost: 9,
    maxVideosPerPost: 1,
    maxImageSizeBytes: 10 * 1024 * 1024,
    maxVideoSizeBytes: 200 * 1024 * 1024,
    allowedImageMimeTypes: ['image/jpeg', 'image/png', 'image/gif'],
    allowedVideoMimeTypes: ['video/mp4'],
    requiredScopes: [
      'r_organization_social',
      'w_organization_social',
      'rw_organization_admin',
    ],
    eligibilityNotes:
      'Only LinkedIn Organization (Company) Pages are supported via urn:li:organization:{id}. Authenticating user must be an Administrator or Content Admin on the target Organization Page.',
    appReviewNotes:
      'Requires approved LinkedIn Community Management API access. Requests must include Linkedin-Version (YYYYMM) and X-Restli-Protocol-Version: 2.0.0 headers.',
  },
};
