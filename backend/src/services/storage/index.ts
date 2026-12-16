import { env } from '../../config/env';
import { StorageProvider } from './storage.interface';
import { S3StorageProvider } from './s3.storage';
import { LocalStorageProvider } from './local.storage';

let cachedProvider: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (cachedProvider) return cachedProvider;
  if (env.STORAGE_PROVIDER === 's3') {
    cachedProvider = new S3StorageProvider();
  } else {
    cachedProvider = new LocalStorageProvider();
  }
  return cachedProvider;
}

export * from './storage.interface';
