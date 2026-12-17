export interface UploadFileInput {
  buffer: Buffer;
  key: string;
  mimeType: string;
  originalName: string;
}

export interface StoredFileResult {
  provider: 's3' | 'local';
  key: string;
  url: string;
}

export interface StorageProvider {
  readonly name: 's3' | 'local';
  upload(input: UploadFileInput): Promise<StoredFileResult>;
  delete(key: string): Promise<void>;
  getSignedUrl?(key: string, expiresInSeconds?: number): Promise<string>;
}
