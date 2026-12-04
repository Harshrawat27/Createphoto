import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/lib/get-user';
import { getStoreUser } from '@/lib/store';
import { SUBSCRIPTION_PLANS } from '@/lib/pricing';
import { CancelSubscriptionButton } from '@/components/store/CancelSubscriptionButton';

export const dynamic = 'force-dynamic';

export default async function BillingPage() {
  const authUser = await getAuthenticatedUser();
  if (!authUser) redirect('/login');
  const user = await getStoreUser(authUser.id);
  if (!user) redirect('/login');

  const sub = user.plan === 'FREE' ? null : SUBSCRIPTION_PLANS[user.plan];

  return (
    <div className='max-w-2xl'>
      <h1 className='font-display text-[34px] font-bold tracking-[-0.02em]'>Billing</h1>
      <dl className='mt-8 divide-y divide-line rounded-2xl border border-line bg-paper'>
        <div className='flex items-center justify-between gap-6 p-6'>
          <dt className='font-semibold'>Lifetime pack</dt>
          <dd className='text-slate'>{user.hasLifetime ? 'Owned' : 'Not purchased'}</dd>
        </div>
        <div className='flex items-center justify-between gap-6 p-6'>
          <dt className='font-semibold'>Weekly plan</dt>
          <dd className='text-slate'>
            {sub ? `${sub.hooksPerWeek} hooks a week, $${sub.price}/month` : 'None'}
          </dd>
        </div>
      </dl>
      {sub && user.subscriptionId && (
        <div className='mt-8'>
          <CancelSubscriptionButton />
        </div>
      )}
      <p className='mt-8 text-sm text-slate'>Signed in as {user.email}</p>
    </div>
  );
}
