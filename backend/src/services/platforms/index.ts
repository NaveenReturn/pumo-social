import { PlatformType } from '@prisma/client';
import { FacebookPlatformService } from './facebook.service';
import { InstagramPlatformService } from './instagram.service';
import { LinkedInPlatformService } from './linkedin.service';
import { SocialPlatformService } from './platform.interface';

const registry: Record<PlatformType, SocialPlatformService> = {
  [PlatformType.FACEBOOK]: new FacebookPlatformService(),
  [PlatformType.INSTAGRAM]: new InstagramPlatformService(),
  [PlatformType.LINKEDIN]: new LinkedInPlatformService(),
};

export function getPlatformService(platform: PlatformType): SocialPlatformService {
  return registry[platform];
}

export function getAllPlatformStatuses() {
  return Object.values(registry).map((svc) => ({
    platform: svc.platform,
    configured: svc.isConfigured(),
  }));
}

export * from './platform.interface';
