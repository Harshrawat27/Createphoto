import Link from 'next/link';

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className='flex items-center gap-2 font-display text-[22px] font-extrabold tracking-tight text-ink'>
      <svg aria-hidden width='28' height='28' viewBox='0 0 64 64'>
        <rect width='64' height='64' rx='16' fill='#FE2C55' />
        <path
          d='M25.2 20.6v22.8c0 1.6 1.7 2.6 3.1 1.8l19.6-11.4c1.4-.8 1.4-2.8 0-3.6L28.3 18.8c-1.4-.8-3.1.2-3.1 1.8Z'
          fill='#fff'
        />
      </svg>
      ViralUGCHook
    </Link>
  );
}
