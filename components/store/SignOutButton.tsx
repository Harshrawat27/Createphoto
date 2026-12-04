'use client';

import { authClient } from '@/lib/auth-client';

export function SignOutButton() {
  return (
    <button
      type='button'
      onClick={async () => {
        await authClient.signOut();
        window.location.href = '/';
      }}
      className='cursor-pointer text-sm font-medium text-slate hover:text-ink'
    >
      Sign out
    </button>
  );
}
