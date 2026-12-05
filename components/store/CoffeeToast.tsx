'use client';

import { useEffect, useState } from 'react';

export const COFFEE_URL = 'https://buymeacoffee.com/harshrawat';
const SEEN_KEY = 'vuh-coffee-dismissed';
export const DOWNLOAD_EVENT = 'vuh:download';

function dismissedThisSession() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Small "Buy me a coffee" toast in the corner.
 * trigger="delay": shows after delayMs. trigger="download": shows after the first clip download.
 * Once closed it stays hidden for the rest of the browser session.
 */
export function CoffeeToast({ trigger, delayMs = 20000 }: { trigger: 'delay' | 'download'; delayMs?: number }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (dismissedThisSession()) return;
    if (trigger === 'delay') {
      const t = setTimeout(() => setShow(true), delayMs);
      return () => clearTimeout(t);
    }
    // small pause so the browser's download starts first
    const onDownload = () => setTimeout(() => setShow(true), 1500);
    window.addEventListener(DOWNLOAD_EVENT, onDownload, { once: true });
    return () => window.removeEventListener(DOWNLOAD_EVENT, onDownload);
  }, [trigger, delayMs]);

  const close = () => {
    setShow(false);
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {}
  };

  if (!show) return null;
  return (
    <div
      role='status'
      className='bubble-in fixed bottom-5 right-5 z-[90] flex items-center gap-3 rounded-2xl border border-line bg-paper py-3 pl-4 pr-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]'
    >
      <a
        href={COFFEE_URL}
        target='_blank'
        rel='noopener noreferrer'
        onClick={close}
        className='flex items-center gap-2 rounded-full bg-[#ffdd00] px-4 py-2 text-sm font-semibold text-black hover:bg-[#ffd000]'
      >
        <span aria-hidden>☕</span> Buy me a coffee
      </a>
      <button
        type='button'
        onClick={close}
        aria-label='Close'
        className='grid h-8 w-8 cursor-pointer place-items-center rounded-full text-xl text-slate hover:bg-white/10 hover:text-ink'
      >
        ×
      </button>
    </div>
  );
}
