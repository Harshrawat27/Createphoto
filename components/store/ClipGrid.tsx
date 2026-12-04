'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export type Clip = {
  slug: string;
  title: string;
  src: string;
  poster: string;
  duration: number;
};

/** Muted clip that only plays while on screen, so a big grid stays light. */
export function AutoClip({ clip, className, eager = false }: { clip: Clip; className?: string; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={clip.src}
      poster={clip.poster}
      muted
      loop
      playsInline
      preload={eager ? 'auto' : 'none'}
      aria-label={clip.title}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}

export function ClipGrid({ clips }: { clips: Clip[] }) {
  return (
    <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'>
      {clips.map((clip) => (
        <li key={clip.slug} className='group relative aspect-[9/16] overflow-hidden rounded-xl bg-ink/10'>
          <AutoClip clip={clip} />
          <span className='pointer-events-none absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white tabular-nums'>
            {clip.duration.toFixed(0)}s
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Two endless rows of clips drifting in opposite directions. Hover a row to pause it. */
export function ClipMarquee({ clips }: { clips: Clip[] }) {
  const rows = [clips.filter((_, i) => i % 2 === 0), clips.filter((_, i) => i % 2 === 1)].filter((r) => r.length);
  return (
    <div className='marquee-mask flex flex-col gap-3 overflow-hidden' aria-label={`${clips.length} preview clips`}>
      {rows.map((row, r) => (
        <div key={r} className='marquee-row overflow-hidden'>
          <ul
            className='marquee-track flex w-max gap-3'
            data-reverse={r === 1 ? '' : undefined}
            style={{ animationDuration: `${row.length * 5}s` }}
          >
            {[...row, ...row].map((clip, i) => (
              <li
                key={`${clip.slug}-${i}`}
                aria-hidden={i >= row.length || undefined}
                className='relative aspect-[9/16] w-[150px] shrink-0 overflow-hidden rounded-xl bg-ink/10 md:w-[190px]'
              >
                <AutoClip clip={clip} />
                <span className='pointer-events-none absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white tabular-nums'>
                  {clip.duration.toFixed(0)}s
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
