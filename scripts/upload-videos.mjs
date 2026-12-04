// Upload processed clips to R2 and register them in the database.
//
//   node --env-file=.env.local scripts/upload-videos.mjs ~/Desktop/tiktok_sell/processed [--access=LIFETIME]
//
// Public bucket  (R2_BUCKET_NAME):         videos/preview/<slug>.mp4, videos/poster/<slug>.jpg
// Private bucket (R2_PRIVATE_BUCKET_NAME): originals/<slug>.mp4
// Safe to re-run: files and rows are overwritten/upserted by slug.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { PrismaClient } from '@prisma/client';

const dir = process.argv[2];
const access = (process.argv.find((a) => a.startsWith('--access=')) ?? '--access=LIFETIME').split('=')[1];
if (!dir || !existsSync(join(dir, 'manifest.json'))) {
  console.error('Usage: node --env-file=.env.local scripts/upload-videos.mjs <processed-dir> [--access=LIFETIME|PRO|ULTRA]');
  process.exit(1);
}
for (const k of ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET_NAME', 'R2_PRIVATE_BUCKET_NAME', 'R2_PUBLIC_URL', 'DATABASE_URL']) {
  if (!process.env[k]) { console.error(`Missing env var ${k}`); process.exit(1); }
}

const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
});
const prisma = new PrismaClient();
const publicBase = process.env.R2_PUBLIC_URL.replace(/\/$/, '');

async function put(bucket, key, file, type) {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return; // already uploaded
  } catch {}
  await s3.send(new PutObjectCommand({
    Bucket: bucket, Key: key, Body: readFileSync(file), ContentType: type,
    CacheControl: 'public, max-age=31536000, immutable',
  }));
}

const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
let n = 0;
for (const v of manifest) {
  const previewKey = `videos/preview/${v.slug}.mp4`;
  const posterKey = `videos/poster/${v.slug}.jpg`;
  const originalKey = `originals/${v.slug}.mp4`;

  await put(process.env.R2_BUCKET_NAME, previewKey, join(dir, 'preview', `${v.slug}.mp4`), 'video/mp4');
  await put(process.env.R2_BUCKET_NAME, posterKey, join(dir, 'poster', `${v.slug}.jpg`), 'image/jpeg');
  await put(process.env.R2_PRIVATE_BUCKET_NAME, originalKey, join(dir, 'original', `${v.slug}.mp4`), 'video/mp4');

  const number = v.slug.replace('hook-', '');
  const data = {
    title: `Reaction hook ${number}`,
    previewUrl: `${publicBase}/${previewKey}`,
    posterUrl: `${publicBase}/${posterKey}`,
    originalKey,
    width: v.width, height: v.height, duration: v.duration, bytes: v.bytes,
    access,
    sortOrder: Number(number),
  };
  await prisma.video.upsert({
    where: { slug: v.slug },
    create: { slug: v.slug, featured: n < 12, ...data },
    update: data,
  });
  n++;
  console.log(`[${n}/${manifest.length}] ${v.slug}`);
}
await prisma.$disconnect();
console.log('Done.');
