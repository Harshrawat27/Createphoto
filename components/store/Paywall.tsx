'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckoutButton } from '@/components/store/CheckoutButton';

export type PaywallData = {
  lifetime: {
    price: string; // "$4.99"
    tierLabel: string; // e.g. "Spots 1–10"
    seatsLeft: number | null;
    seats: number | null;
    nextPrice: string | null; // "$7.99"
    total: number; // clips promised in the pack
    note: string | null; // "50 today · 50 more by Dec 11"
  };
  plans: {
    key: 'pro' | 'ultra';
    title: string; // "80 new hooks a month"
    rate: string; // "20/week · 80/month"
    price: number;
    regularPrice: number | null; // shown struck through during early pricing
  }[];
  showPlans: { pro: boolean; ultra: boolean };
  ownsLifetime: boolean;
};

const PaywallContext = createContext<{ open: () => void }>({ open: () => {} });
export const usePaywall = () => useContext(PaywallContext);

/** Wraps the dashboard; any locked action calls usePaywall().open() to show the purchase popup. */
export function Paywall({ data, children }: { data: PaywallData; children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      prev?.focus();
    };
  }, [isOpen]);

  const { lifetime, plans, showPlans, ownsLifetime } = data;

  return (
    <PaywallContext.Provider value={{ open }}>
      {children}
      {isOpen && (
        <div
          className='fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/80 px-4 py-10 backdrop-blur-sm md:items-center'
          onClick={() => setOpen(false)}
        >
          <div
            ref={dialogRef}
            role='dialog'
            aria-modal='true'
            aria-labelledby='paywall-title'
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className='relative w-full max-w-5xl rounded-3xl border border-line bg-paper p-6 outline-none md:p-10'
          >
            <button
              type='button'
              onClick={() => setOpen(false)}
              aria-label='Close'
              className='absolute right-5 top-5 grid h-9 w-9 cursor-pointer place-items-center rounded-full text-2xl text-slate hover:bg-white/10 hover:text-ink'
            >
              ×
            </button>
            <h2 id='paywall-title' className='font-display text-[28px] font-bold tracking-[-0.02em] md:text-[34px]'>
              Unlock the clean clips
            </h2>
            <p className='mt-2 max-w-xl text-slate'>
              Pick a plan to download every clip without the watermark, in full quality.
            </p>

            <div className='mt-8 grid gap-4 md:grid-cols-3'>
              {/* Lifetime: current tier */}
              <div className='flex flex-col rounded-2xl bg-white p-6 text-black'>
                <div className='flex items-center justify-between gap-3'>
                  <span className='text-[15px] font-semibold'>Lifetime pack</span>
                  <span className='rounded-full bg-alert px-3 py-1 text-xs font-semibold text-white'>Best value</span>
                </div>
                <p className='mt-4 font-display text-5xl font-extrabold tracking-tight'>{lifetime.price}</p>
                <p className='mt-1 text-sm text-black/60'>No subscription, yours to keep</p>
                {lifetime.seats !== null && lifetime.seatsLeft !== null && (
                  <div className='mt-4'>
                    <div className='h-2 overflow-hidden rounded-full bg-black/10'>
                      <div
                        className='h-full rounded-full bg-alert'
                        style={{ width: `${((lifetime.seats - lifetime.seatsLeft) / lifetime.seats) * 100}%` }}
                      />
                    </div>
                    <p className='mt-2 text-sm text-black/60'>
                      {lifetime.seatsLeft} of {lifetime.seats} spots left
                      {lifetime.nextPrice ? `, then ${lifetime.nextPrice}` : ''}
                    </p>
                  </div>
                )}
                <ul className='mt-5 space-y-2 text-sm text-black/80'>
                  <li>All {lifetime.total} reaction hooks</li>
                  <li>Clean, full-quality MP4s</li>
                  <li>No subscription</li>
                </ul>
                {ownsLifetime ? (
                  <p className='mt-auto pt-6 text-center text-sm font-semibold text-black/60'>You own this pack</p>
                ) : (
                  <CheckoutButton plan='lifetime' className='mt-auto pt-6 [&_p]:text-black/60' note={lifetime.note}>
                    Get {lifetime.total} clips for {lifetime.price}
                  </CheckoutButton>
                )}
              </div>

              {/* Monthly plans */}
              {plans.map((p) => {
                const available = showPlans[p.key];
                return (
                  <div key={p.key} className='flex flex-col rounded-2xl border border-line bg-black p-6'>
                    <span className='text-[15px] font-semibold'>Monthly plan</span>
                    <p className='mt-4 flex items-baseline gap-2'>
                      <span className='font-display text-5xl font-extrabold tracking-tight'>${p.price}</span>
                      {p.regularPrice && <span className='text-lg text-slate line-through'>${p.regularPrice}</span>}
                      <span className='text-slate'>/ month</span>
                    </p>
                    <p className='mt-1 text-sm text-slate'>{p.rate}</p>
                    <ul className='mt-5 space-y-2 text-sm'>
                      <li>{p.title}</li>
                      <li>Includes all {lifetime.total} pack clips</li>
                      <li>Cancel any time</li>
                    </ul>
                    {available ? (
                      <CheckoutButton
                        plan={p.key}
                        variant={p.key === 'ultra' ? 'dark' : 'outline'}
                        className='mt-auto pt-6'
                      >
                        Get {p.title.split(' ')[0]}/month for ${p.price}
                      </CheckoutButton>
                    ) : (
                      <p className='mt-auto pt-6 text-center text-sm font-medium text-slate'>Your current plan</p>
                    )}
                  </div>
                );
              })}
            </div>
            <p className='mt-6 text-center text-xs text-slate'>
              Instant access after payment. All sales are final, no refunds.
            </p>
          </div>
        </div>
      )}
    </PaywallContext.Provider>
  );
}
