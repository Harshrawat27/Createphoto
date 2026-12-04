import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/lib/get-user';
import { Logo } from '@/components/store/Logo';
import { SignOutButton } from '@/components/store/SignOutButton';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthenticatedUser();
  if (!user) redirect('/login');

  return (
    <div className='min-h-screen bg-mist text-ink'>
      <header className='sticky top-0 z-40 border-b border-line/70 bg-mist/85 backdrop-blur-md'>
        <nav className='mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5'>
          <div className='flex items-center gap-8'>
            <Logo href='/dashboard' />
            <div className='flex gap-6 text-[15px] font-medium text-slate'>
              <Link href='/dashboard' className='hover:text-ink'>Library</Link>
              <Link href='/dashboard/settings' className='hover:text-ink'>Billing</Link>
            </div>
          </div>
          <div className='flex items-center gap-4'>
            <span className='hidden text-sm text-slate sm:inline'>{user.email}</span>
            <SignOutButton />
          </div>
        </nav>
      </header>
      <main className='mx-auto max-w-6xl px-5 py-10'>{children}</main>
    </div>
  );
}
