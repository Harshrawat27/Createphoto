'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

type Plan = 'lifetime' | 'pro' | 'ultra';

export async function startCheckout(plan: Plan): Promise<{ redirect?: string; error?: string }> {
  const res = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan }),
  });
  if (res.status === 401) return { redirect: `/login?plan=${plan}` };
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.url) {
    const base = json.error || 'Could not start checkout. Try again.';
    // Show the payment provider's exact reason when the server passes it on.
    const reason = json.detail?.message ? ` Dodo says: ${json.detail.message}` : '';
    return { error: base + reason };
  }
  return { redirect: json.url };
}

export function CheckoutButton({
  plan,
  children,
  variant = 'primary',
  className,
  note,
}: {
  plan: Plan;
  children: React.ReactNode;
  variant?: 'primary' | 'dark' | 'outline';
  className?: string;
  note?: string | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <button
        type='button'
        disabled={loading}
        onClick={async () => {
          setLoading(true);
          setError(null);
          const result = await startCheckout(plan);
          if (result.error) {
            setError(result.error);
            setLoading(false);
          } else if (result.redirect?.startsWith('http')) {
            window.location.href = result.redirect;
          } else if (result.redirect) {
            router.push(result.redirect);
          }
        }}
        className={cn(
          'inline-flex h-13 items-center justify-center rounded-full px-7 text-[15px] font-semibold transition-colors disabled:opacity-60 cursor-pointer',
          variant === 'primary' && 'bg-alert text-white hover:bg-alert-deep',
          variant === 'dark' && 'bg-white text-black hover:bg-white/85',
          variant === 'outline' && 'border border-white/20 bg-transparent text-ink hover:border-white/50'
        )}
      >
        {loading ? 'Opening checkout…' : children}
      </button>
      {note && <p className='text-center text-[13px] text-slate'>{note}</p>}
      {error && (
        <p role='alert' className='text-sm text-alert'>
          {error}
        </p>
      )}
    </div>
  );
}
