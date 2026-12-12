'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { TopNav } from '@/components/TopNav';
import { btnPrimary, btnSecondary } from '@/components/games/ui';
import { emailAuth, friendlyAuthError, googleSignIn } from '@/lib/authActions';

export default function SignIn() {
  const router = useRouter();
  const { user, configured } = useAuth();
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<void>) {
    setBusy(true); setError('');
    try { await fn(); router.push('/profile'); } catch (e) { setError(friendlyAuthError(e)); } finally { setBusy(false); }
  }
  const input = 'h-11 w-full rounded border border-line bg-ink-800 px-3 text-base text-t1';

  return (
    <main className="mx-auto max-w-[1100px] px-4 sm:px-5 pb-16">
      <TopNav />
      <div className="mx-auto mt-8 max-w-[420px]">
        <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">{mode === 'signup' ? 'Create your account' : 'Sign in'}</h1>
        <p className="mb-6 mt-2 text-t2">
          {user?.isAnonymous && mode === 'signup' ? 'Your guest progress, XP and records are kept when you create an account.' : 'Accounts appear on the public leaderboards.'}
        </p>
        {!configured && <p className="mb-4 rounded border border-line bg-ink-800 p-3 text-sm text-t2">Firebase is not configured on this build, so sign-in is unavailable.</p>}
        <button disabled={busy || !configured} onClick={() => run(googleSignIn)} className={`${btnSecondary} w-full`}>Continue with Google</button>
        <div className="my-5 text-center text-sm text-t3">or use email</div>
        <form onSubmit={(e) => { e.preventDefault(); void run(() => emailAuth(mode, email.trim(), password)); }} className="space-y-3">
          <label className="block text-sm text-t2">Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${input} mt-1`} /></label>
          <label className="block text-sm text-t2">Password<input type="password" required minLength={6} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} className={`${input} mt-1`} /></label>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <button type="submit" disabled={busy || !configured} className={`${btnPrimary} w-full`}>{mode === 'signup' ? 'Create account' : 'Sign in'}</button>
        </form>
        <button onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); }} className="mt-5 text-sm text-t2 underline hover:text-t1">
          {mode === 'signup' ? 'Already have an account? Sign in' : 'New here? Create an account'}
        </button>
        {mode === 'signin' && <p className="mt-3 text-xs text-t3">Signing in to an existing account switches to it. Guest progress from this device is not merged yet.</p>}
      </div>
    </main>
  );
}
