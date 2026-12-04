import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { signOriginal } from '@/lib/r2';
import { allowedAccess, getStoreUser } from '@/lib/store';

// GET /api/download/hook-001 -> 302 to a 5-minute signed link of the clean file.
export async function GET(_req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;

  const session = await auth.api.getSession({ headers: new Headers(await headers()) });
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL('/login', process.env.NEXT_PUBLIC_APP_URL || _req.url));
  }

  const user = await getStoreUser(session.user.id);
  const video = await prisma.video.findUnique({ where: { slug } });
  if (!user || !video) return new NextResponse('Not found', { status: 404 });

  if (!allowedAccess(user).includes(video.access)) {
    return new NextResponse('Your plan does not include this clip', { status: 403 });
  }

  const url = await signOriginal(video.originalKey, { download: `${video.slug}.mp4` });
  return NextResponse.redirect(url);
}
