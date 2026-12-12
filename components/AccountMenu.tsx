'use client';
import Link from 'next/link';
import { useAuth } from './AuthProvider';
import { signOutUser } from '@/lib/authActions';

export function AccountMenu() {
  const { user, ready, configured } = useAuth();
  const cls = 'rounded px-3 py-2 text-sm font-semibold text-t2 transition-colors duration-100 hover:bg-ink-800 hover:text-t1';
  if (!configured || !ready) return null;
  if (user && !user.isAnonymous) {
    return (
      <span className="flex items-center gap-1">
        <span className="hidden max-w-[10ch] truncate text-sm text-t2 sm:inline">{user.displayName ?? user.email}</span>
        <button onClick={() => void signOutUser()} className={cls}>Sign out</button>
      </span>
    );
  }
  return <Link href="/sign-in" className="ml-1 rounded bg-ink-800 px-3 py-2 text-sm font-semibold text-t1 transition-colors duration-100 hover:bg-ink-700">Sign in</Link>;
}
