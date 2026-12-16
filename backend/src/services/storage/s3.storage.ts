import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../../config/env';
import { ServiceUnavailableError } from '../../utils/errors';
import { StorageProvider, StoredFileResult, UploadFileInput } from './storage.interface';

export class S3StorageProvider implements StorageProvider {
  public readonly name = 's3' as const;
  private client: S3Client;
  private bucket: string;

  constructor() {
    if (!env.S3_BUCKET || !env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY) {
      throw new ServiceUnavailableError(
        'S3 storage provider is enabled, but S3_BUCKET, S3_ACCESS_KEY_ID, or S3_SECRET_ACCESS_KEY is missing.'
      );
    }
    this.bucket = env.S3_BUCKET;
    this.client = new S3Client({
      region: env.S3_REGION || 'us-east-1',
      ...(env.S3_ENDPOINT ? { endpoint: env.S3_ENDPOINT, forcePathStyle: true } : {}),
      credentials: {
        accessKeyId: env.S3_ACCESS_KEY_ID,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      },
    });
  }

  async upload(input: UploadFileInput): Promise<StoredFileResult> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: input.key,
        Body: input.buffer,
        ContentType: input.mimeType,
      })
    );

    const baseUrl = env.S3_PUBLIC_BASE_URL
      ? env.S3_PUBLIC_BASE_URL.replace(/\/+$/, '')
      : env.S3_ENDPOINT
        ? `${env.S3_ENDPOINT.replace(/\/+$/, '')}/${this.bucket}`
        : `https://${this.bucket}.s3.${env.S3_REGION}.amazonaws.com`;

    return {
      provider: 's3',
      key: input.key,
      url: `${baseUrl}/${input.key}`,
    };
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );
  }

  async getSignedUrl(key: string, expiresInSeconds = 3600): Promise<string> {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
      { expiresIn: expiresInSeconds }
    );
  }
}
