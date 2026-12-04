'use client';

import { useState } from 'react';

export function CancelSubscriptionButton() {
  const [state, setState] = useState<'idle' | 'confirm' | 'loading' | 'done' | 'error'>('idle');

  if (state === 'done') {
    return <p className='text-slate'>Your monthly plan is cancelled. You keep access until the end of this billing period.</p>;
  }

  return (
    <div className='flex flex-col gap-3'>
      {state === 'confirm' ? (
        <div className='flex flex-wrap items-center gap-3'>
          <span className='text-[15px]'>Cancel your monthly plan at the end of this billing period?</span>
          <button
            type='button'
            className='cursor-pointer rounded-full bg-white px-5 py-2 text-sm font-semibold text-black'
            onClick={async () => {
              setState('loading');
              const res = await fetch('/api/cancel-subscription', { method: 'POST' });
              setState(res.ok ? 'done' : 'error');
            }}
          >
            Cancel plan
          </button>
          <button type='button' className='cursor-pointer text-sm font-semibold text-slate' onClick={() => setState('idle')}>
            Keep plan
          </button>
        </div>
      ) : (
        <button
          type='button'
          disabled={state === 'loading'}
          onClick={() => setState('confirm')}
          className='cursor-pointer self-start rounded-full border border-line bg-paper px-5 py-2 text-sm font-semibold hover:border-white/40'
        >
          {state === 'loading' ? 'Cancelling…' : 'Cancel monthly plan'}
        </button>
      )}
      {state === 'error' && <p role='alert' className='text-sm text-alert'>Couldn’t cancel the plan. Try again, or email support.</p>}
    </div>
  );
}
