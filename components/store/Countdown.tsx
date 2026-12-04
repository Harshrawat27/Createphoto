'use client';

import { useEffect, useState } from 'react';

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60) };
}

export function Countdown({ until }: { until: string }) {
  const end = new Date(until).getTime();
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setLeft(end - Date.now());
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [end]);

  if (left === null) return null;
  if (left <= 0) return <span>Early pricing has ended</span>;
  const { d, h, m } = parts(left);
  return (
    <span className='tabular-nums'>
      Early pricing ends in {d}d {h}h {m}m
    </span>
  );
}
