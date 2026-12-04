import Link from 'next/link';

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className='flex items-center gap-2 font-display text-[22px] font-extrabold tracking-tight text-ink'>
      <span aria-hidden className='grid h-7 w-7 place-items-center rounded-lg bg-alert text-white'>
        <svg width='12' height='14' viewBox='0 0 12 14' fill='currentColor'>
          <path d='M1 1.2v11.6c0 .6.7 1 1.2.7l9.2-5.8a.8.8 0 0 0 0-1.4L2.2.5C1.7.2 1 .6 1 1.2Z' />
        </svg>
      </span>
      PicLore
    </Link>
  );
}
