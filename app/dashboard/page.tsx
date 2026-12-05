import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/get-user';
import { allowedAccess, getStoreUser } from '@/lib/store';
import { signOriginal } from '@/lib/r2';
import { LibraryClip } from '@/components/store/LibraryClip';
import { CoffeeToast, COFFEE_URL } from '@/components/store/CoffeeToast';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const authUser = await getAuthenticatedUser();
  if (!authUser) redirect('/login');
  const user = await getStoreUser(authUser.id);
  if (!user) redirect('/login');

  const allowed = allowedAccess(user);
  const videos = await prisma.video.findMany({
    where: { access: { in: allowed } },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });

  // Clean files play and download through short-lived signed links.
  const items = await Promise.all(
    videos.map(async (v) => ({
      slug: v.slug,
      title: v.title,
      poster: v.posterUrl,
      duration: v.duration,
      src: await signOriginal(v.originalKey, { expiresIn: 3600 }),
    }))
  );

  return (
    <div>
      <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-end'>
        <div>
          <h1 className='font-display text-[34px] font-bold tracking-[-0.02em]'>Your library</h1>
          <p className='mt-2 text-slate'>
            {items.length} clips, free to download. Hover to preview, click Download for the clean MP4.
          </p>
        </div>
        <a
          href={COFFEE_URL}
          target='_blank'
          rel='noopener noreferrer'
          className='inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#ffdd00] px-5 py-2.5 text-sm font-semibold text-black hover:bg-[#ffd000] sm:self-auto'
        >
          <span aria-hidden>☕</span> Buy me a coffee
        </a>
      </div>

      {items.length === 0 ? (
        <p className='mt-10 rounded-xl border border-dashed border-line p-10 text-center text-slate'>
          No clips yet. New hooks show up here as soon as they’re added.
        </p>
      ) : (
        <ul className='mt-10 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'>
          {items.map((item) => (
            <LibraryClip key={item.slug} {...item} />
          ))}
        </ul>
      )}

      <CoffeeToast trigger='download' />
    </div>
  );
}
