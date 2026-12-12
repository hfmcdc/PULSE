'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { BadgeShare } from '@/components/BadgeShare';
import { Footer } from '@/components/Footer';
import { TopNav } from '@/components/TopNav';
import { api } from '@/lib/api';
import { badgeUrl } from '@/lib/badges';
import { ACHIEVEMENTS } from '@/lib/server/achievements';

interface Data { user: { displayName: string; achievements: string[] } | null }

export default function Badges() {
  const { ready, configured, getToken } = useAuth();
  const [data, setData] = useState<Data | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!configured) { setState('error'); return; }
    (async () => { try { setData(await api<Data>('/api/profile', { token: await getToken() })); setState('ok'); } catch { setState('error'); } })();
  }, [ready, configured, getToken]);

  // Stored oldest first, shown newest first.
  const earned = [...(data?.user?.achievements ?? [])].reverse();
  const locked = ACHIEVEMENTS.filter((a) => !earned.includes(a.id));

  return (
    <main className="mx-auto max-w-[1100px] px-4 sm:px-5 pb-8">
      <TopNav />
      <Link href="/profile" className="mt-5 inline-block text-sm text-t2 underline sm:mt-10">Back to profile</Link>
      <h1 className="mb-2 mt-3 font-display text-3xl font-bold leading-none sm:text-5xl">Your badges</h1>
      {state === 'loading' && <p className="mb-10 text-t2">Loading your badges.</p>}
      {state === 'error' && <p className="mb-10 text-t2">Your badges could not be loaded. Check your connection and reload the page.</p>}
      {state === 'ok' && (
        <>
          <p className="mb-5 text-t2">{earned.length} of {ACHIEVEMENTS.length} earned{earned.length ? '. Tap a badge to share it.' : '. Finish a ranked run to get your first.'}</p>
          <ul className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {earned.map((id) => (
              <li key={id}>
                <button type="button" onClick={() => setOpen(id)} className="block w-full rounded p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={badgeUrl(id)} alt={ACHIEVEMENTS.find((a) => a.id === id)?.name ?? id} className="w-full" />
                </button>
              </li>
            ))}
          </ul>
          {locked.length > 0 && <h2 className="mb-3 font-display text-xl font-bold sm:text-2xl">Still to earn</h2>}
          <ul className="mb-10 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {locked.map((a) => (
              <li key={a.id} className="text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={badgeUrl(a.id)} alt={a.name} className="w-full opacity-30 grayscale" />
                <div className="mt-1 text-xs text-t2">{a.requirement}</div>
              </li>
            ))}
          </ul>
        </>
      )}
      {open && <BadgeShare id={open} player={data?.user?.displayName ?? 'A player'} onClose={() => setOpen(null)} />}
      <Footer />
    </main>
  );
}
