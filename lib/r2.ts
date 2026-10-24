import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

function getS3Client(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID || 'dummy_account_id';
  const accessKeyId = process.env.R2_ACCESS_KEY_ID || 'dummy_access_key';
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || 'dummy_secret_key';

  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}

/**
 * Uploads a buffer or string to Cloudflare R2 / S3-compatible storage.
 * In development or dummy mode, gracefully returns a preview public URL.
 */
export async function uploadToR2(
  key: string,
  body: Buffer | Uint8Array | string,
  contentType: string
): Promise<string> {
  const bucketName = process.env.R2_BUCKET_NAME || 'go-online-assets';
  const publicDomain = (process.env.R2_PUBLIC_DOMAIN || 'https://assets.example.com').replace(/\/$/, '');

  // Detect dummy credentials for safe testing/offline mocking
  const isDummy =
    !process.env.R2_ACCESS_KEY_ID ||
    process.env.R2_ACCESS_KEY_ID.startsWith('dummy_');

  if (isDummy) {
    // Return deterministic mock asset URL
    return `${publicDomain}/${key}`;
  }

  const s3 = getS3Client();
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: body,
    ContentType: contentType,
  });

  await s3.send(command);
  return `${publicDomain}/${key}`;
}
