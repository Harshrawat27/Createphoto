'use client';

import { useRef } from 'react';
import { usePaywall } from '@/components/store/Paywall';

/** Library clip: plays on hover/tap. Unlocked: downloads the clean file. Locked: any click opens the purchase popup. */
export function LibraryClip({
  slug,
  title,
  src,
  poster,
  duration,
  locked,
}: {
  slug: string;
  title: string;
  src: string;
  poster: string;
  duration: number;
  locked: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const { open } = usePaywall();
  const play = () => ref.current?.play().catch(() => {});
  const stop = () => ref.current?.pause();

  return (
    <li className='flex flex-col gap-2'>
      <div
        className='relative aspect-[9/16] overflow-hidden rounded-xl bg-ink/10'
        onMouseEnter={play}
        onMouseLeave={stop}
        onTouchStart={play}
        onClick={locked ? open : undefined}
        role={locked ? 'button' : undefined}
        tabIndex={locked ? 0 : undefined}
        onKeyDown={locked ? (e) => (e.key === 'Enter' || e.key === ' ') && open() : undefined}
        aria-label={locked ? `${title}: unlock to download` : undefined}
        style={locked ? { cursor: 'pointer' } : undefined}
      >
        <video ref={ref} src={src} poster={poster} muted loop playsInline preload='none' aria-label={title} className='h-full w-full object-cover' />
        <span className='absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white tabular-nums'>
          {duration.toFixed(0)}s
        </span>
      </div>
      <div className='flex items-center justify-between gap-2'>
        <span className='truncate text-sm font-medium'>{title}</span>
        {locked ? (
          <button type='button' onClick={open} className='flex cursor-pointer items-center gap-1 text-sm font-semibold text-alert hover:underline'>
            <svg aria-hidden width='12' height='12' viewBox='0 0 24 24' fill='currentColor'>
              <path d='M17 9V7a5 5 0 0 0-10 0v2H5v13h14V9h-2Zm-8-2a3 3 0 0 1 6 0v2H9V7Z' />
            </svg>
            Download
          </button>
        ) : (
          <a href={`/api/download/${slug}`} className='text-sm font-semibold text-alert hover:underline'>
            Download
          </a>
        )}
      </div>
    </li>
  );
}
