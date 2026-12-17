import fs from 'fs/promises';
import path from 'path';
import { env } from '../../config/env';
import { StorageProvider, StoredFileResult, UploadFileInput } from './storage.interface';

export class LocalStorageProvider implements StorageProvider {
  public readonly name = 'local' as const;
  private baseDir: string;

  constructor() {
    this.baseDir = path.resolve(process.cwd(), env.LOCAL_UPLOAD_DIR);
  }

  async upload(input: UploadFileInput): Promise<StoredFileResult> {
    const safeKey = input.key.replace(/^\/+/, '');
    const fullPath = path.join(this.baseDir, safeKey);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, input.buffer);

    const appUrl = env.APP_URL.replace(/\/+$/, '');
    return {
      provider: 'local',
      key: safeKey,
      url: `${appUrl}/uploads/${safeKey.replace(/\\/g, '/')}`,
    };
  }

  async delete(key: string): Promise<void> {
    const safeKey = key.replace(/^\/+/, '');
    const fullPath = path.join(this.baseDir, safeKey);
    await fs.unlink(fullPath).catch(() => undefined);
  }
}
