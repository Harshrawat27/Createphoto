'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { startCheckout } from '@/components/store/CheckoutButton';

/** After sign-in from a pricing button, continue straight to checkout. */
export function AutoCheckout() {
  const params = useSearchParams();
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const plan = params.get('checkout');

  useEffect(() => {
    if (started.current) return;
    if (plan !== 'lifetime' && plan !== 'pro' && plan !== 'ultra') return;
    started.current = true;
    startCheckout(plan).then((r) => {
      if (r.redirect?.startsWith('http')) window.location.href = r.redirect;
      else if (r.error) {
        setError(r.error);
        router.replace('/dashboard');
      }
    });
  }, [plan, router]);

  if (error) return <p role='alert' className='mb-6 rounded-xl bg-alert/10 p-4 text-alert-deep'>{error}</p>;
  if (plan && !error) return <p className='mb-6 rounded-xl bg-paper p-4 text-slate'>Opening checkout…</p>;
  return null;
}
