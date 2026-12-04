import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/get-user';
import { allowedAccess, getLifetimeTierState, getStoreUser } from '@/lib/store';
import { signOriginal } from '@/lib/r2';
import {
  PACK_COMPLETE_BY,
  PACK_COMPLETE_LABEL,
  PACK_TOTAL,
  SUBSCRIPTION_PLANS,
  formatUsd,
  isEarlyPricing,
  packDeliveryNote,
  planRate,
} from '@/lib/pricing';
import { CheckoutButton } from '@/components/store/CheckoutButton';
import { AutoCheckout } from '@/components/store/AutoCheckout';
import { LibraryClip } from '@/components/store/LibraryClip';
import { Paywall, type PaywallData } from '@/components/store/Paywall';

export const dynamic = 'force-dynamic';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const authUser = await getAuthenticatedUser();
  if (!authUser) redirect('/login');
  const user = await getStoreUser(authUser.id);
  if (!user) redirect('/login');

  const { payment } = await searchParams;
  const allowed = allowedAccess(user);
  const hasAccess = allowed.length > 0;
  const [videos, tierState] = await Promise.all([
    prisma.video.findMany({ orderBy: [{ createdAt: 'desc' }, { sortOrder: 'asc' }] }),
    getLifetimeTierState(),
  ]);

  // Unlocked clips play the clean file (1-hour signed link); locked ones show the watermarked preview.
  const items = await Promise.all(
    videos
      .filter((v) => hasAccess || v.access === 'LIFETIME')
      .map(async (v) => {
        const unlocked = allowed.includes(v.access);
        return {
          slug: v.slug,
          title: v.title,
          poster: v.posterUrl,
          duration: v.duration,
          locked: !unlocked,
          src: unlocked ? await signOriginal(v.originalKey, { expiresIn: 3600 }) : v.previewUrl,
        };
      })
  );
  const unlockedCount = items.filter((i) => !i.locked).length;
  const packDelivered = videos.filter((v) => v.access === 'LIFETIME').length;
  const packFilling = packDelivered < PACK_TOTAL && new Date() <= PACK_COMPLETE_BY;

  const early = isEarlyPricing();
  const paywall: PaywallData = {
    lifetime: {
      price: formatUsd(tierState.tier.price),
      tierLabel: tierState.tier.seats ? `First ${tierState.tier.seats}` : 'Lifetime',
      seatsLeft: tierState.seatsLeftInTier,
      seats: tierState.tier.seats,
      nextPrice: tierState.nextTier ? formatUsd(tierState.nextTier.price) : null,
      total: PACK_TOTAL,
      note: packDeliveryNote(packDelivered),
    },
    plans: (['PRO', 'ULTRA'] as const).map((k) => {
      const p = SUBSCRIPTION_PLANS[k];
      return {
        key: k === 'PRO' ? ('pro' as const) : ('ultra' as const),
        title: `${p.hooksPerMonth} new hooks a month`,
        rate: planRate(p),
        price: p.price,
        regularPrice: early ? p.regularPrice : null,
      };
    }),
    showPlans: { pro: user.plan !== 'PRO', ultra: user.plan !== 'ULTRA' },
    ownsLifetime: user.hasLifetime,
  };

  return (
    <Paywall data={paywall}>
      <Suspense>
        <AutoCheckout />
      </Suspense>

      {payment === 'success' && !hasAccess && (
        <p className='mb-6 rounded-xl bg-paper p-4 text-slate'>
          Payment received. Your library unlocks as soon as the payment confirms, usually within a minute. Refresh this page.
        </p>
      )}

      <div className='flex flex-col justify-between gap-6 md:flex-row md:items-end'>
        <div>
          <h1 className='font-display text-[34px] font-bold tracking-[-0.02em]'>Your library</h1>
          <p className='mt-2 text-slate'>
            {hasAccess
              ? `${unlockedCount} clips ready to download. Hover to preview, click Download for the clean MP4.`
              : 'These are watermarked previews. Unlock the pack to download the clean files.'}
          </p>
        </div>
        {!hasAccess && (
          <CheckoutButton plan='lifetime'>
            Unlock all for {formatUsd(tierState.tier.price)}
          </CheckoutButton>
        )}
      </div>

      {packFilling && (
        <div className='mt-8 max-w-md'>
          <div className='h-2 overflow-hidden rounded-full bg-white/10'>
            <div className='h-full rounded-full bg-alert' style={{ width: `${(packDelivered / PACK_TOTAL) * 100}%` }} />
          </div>
          <p className='mt-2 text-sm text-slate'>
            {packDelivered} of {PACK_TOTAL} delivered, the rest by {PACK_COMPLETE_LABEL}
          </p>
        </div>
      )}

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

      {user.plan !== 'ULTRA' && (
        <section id='upgrade' className='mt-20 rounded-2xl border border-line bg-paper p-8'>
          <h2 className='font-display text-2xl font-bold'>Get new trending hooks every month</h2>
          <p className='mt-2 max-w-xl text-slate'>
            Monthly plans add freshly remade reactions to this library and include the full lifetime pack.
          </p>
          <div className='mt-6 flex flex-wrap gap-3'>
            {user.plan !== 'PRO' && (
              <CheckoutButton plan='pro' variant='outline'>
                {SUBSCRIPTION_PLANS.PRO.hooksPerMonth}/month for ${SUBSCRIPTION_PLANS.PRO.price}
              </CheckoutButton>
            )}
            <CheckoutButton plan='ultra' variant='dark'>
              {SUBSCRIPTION_PLANS.ULTRA.hooksPerMonth}/month for ${SUBSCRIPTION_PLANS.ULTRA.price}
            </CheckoutButton>
          </div>
        </section>
      )}
    </Paywall>
  );
}
