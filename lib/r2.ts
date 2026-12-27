import 'server-only'
import { DeleteObjectsCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env
export const r2Ready = Boolean(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET)

const s3 = () => new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID!, secretAccessKey: R2_SECRET_ACCESS_KEY! },
  // SDK-nın avtomatik CRC32 başlığı brauzerdən PUT sorğusunu pozur
  requestChecksumCalculation: 'WHEN_REQUIRED',
})

/** Tip və ölçü imzaya daxildir: bu URL ilə başqa fayl və ya daha böyük fayl yükləmək olmur. */
export const presignPut = (key: string, size: number) =>
  getSignedUrl(s3(), new PutObjectCommand({
    Bucket: R2_BUCKET, Key: key, ContentType: 'image/webp', ContentLength: size, CacheControl: 'public, max-age=31536000, immutable',
  }), { expiresIn: 300, signableHeaders: new Set(['content-type', 'content-length', 'cache-control', 'host']) })

export async function deleteImages(keys: string[]) {
  if (!r2Ready || !keys.length) return
  await s3().send(new DeleteObjectsCommand({
    Bucket: R2_BUCKET,
    Delete: { Quiet: true, Objects: keys.flatMap(k => [{ Key: `${k}.webp` }, { Key: `${k}-thumb.webp` }]) },
  }))
}
