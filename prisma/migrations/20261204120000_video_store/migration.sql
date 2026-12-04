-- Lifetime pack purchase on users
ALTER TABLE "user" ADD COLUMN "hasLifetime" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "user" ADD COLUMN "lifetimePaidAt" TIMESTAMP(3);
ALTER TABLE "user" ADD COLUMN "lifetimePrice" INTEGER;

-- Video library
CREATE TYPE "VideoAccess" AS ENUM ('LIFETIME', 'PRO', 'ULTRA');

CREATE TABLE "video" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "previewUrl" TEXT NOT NULL,
    "posterUrl" TEXT NOT NULL,
    "originalKey" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "duration" DOUBLE PRECISION NOT NULL,
    "bytes" INTEGER NOT NULL,
    "access" "VideoAccess" NOT NULL DEFAULT 'LIFETIME',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "video_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "video_slug_key" ON "video"("slug");
CREATE INDEX "video_access_createdAt_idx" ON "video"("access", "createdAt");
