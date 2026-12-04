'use client';

import { useRef } from 'react';

/** Clean clip in the paid library: plays on hover/tap, downloads on click. */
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
  const play = () => ref.current?.play().catch(() => {});
  const stop = () => ref.current?.pause();

  return (
    <li className='flex flex-col gap-2'>
      <div
        className='relative aspect-[9/16] overflow-hidden rounded-xl bg-ink/10'
        onMouseEnter={play}
        onMouseLeave={stop}
        onTouchStart={play}
      >
        <video ref={ref} src={src} poster={poster} muted loop playsInline preload='none' aria-label={title} className='h-full w-full object-cover' />
        <span className='absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white tabular-nums'>
          {duration.toFixed(0)}s
        </span>
      </div>
      <div className='flex items-center justify-between gap-2'>
        <span className='truncate text-sm font-medium'>{title}</span>
        {locked ? (
          <a href='#upgrade' className='text-sm font-semibold text-slate hover:text-ink'>Locked</a>
        ) : (
          <a href={`/api/download/${slug}`} className='text-sm font-semibold text-alert-deep hover:underline'>
            Download
          </a>
        )}
      </div>
    </li>
  );
}
