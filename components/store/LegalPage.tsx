import Link from 'next/link';
import { Logo } from '@/components/store/Logo';

export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: { heading: string; body: React.ReactNode }[];
}) {
  return (
    <div className='min-h-screen bg-mist text-ink'>
      <header className='mx-auto flex h-16 max-w-6xl items-center px-5'>
        <Logo />
      </header>
      <main className='mx-auto max-w-2xl px-5 pb-24 pt-10'>
        <h1 className='font-display text-[40px] font-bold tracking-[-0.02em]'>{title}</h1>
        <p className='mt-2 text-sm text-slate'>Last updated {updated}</p>
        <div className='mt-10 space-y-10'>
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className='font-display text-xl font-bold'>{s.heading}</h2>
              <div className='mt-3 space-y-3 leading-relaxed text-slate'>{s.body}</div>
            </section>
          ))}
        </div>
        <p className='mt-16 text-sm text-slate'>
          Questions? Email{' '}
          <a href='mailto:harshrawat.dev@gmail.com' className='font-medium text-ink underline underline-offset-2'>
            harshrawat.dev@gmail.com
          </a>
          . <Link href='/' className='underline underline-offset-2'>Back to ViralUGCHook</Link>
        </p>
      </main>
    </div>
  );
}
