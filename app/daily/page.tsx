'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { GameGlyph, HUE_CLASS } from '@/components/GameGlyph';
import { TopNav } from '@/components/TopNav';
import { btnPrimary, btnSecondary } from '@/components/games/ui';
import { api } from '@/lib/api';
import { getGame } from '@/lib/games/registry';
import type { GameId } from '@/lib/games/types';

interface Daily { day: string; game: GameId; resetsAt: string; played: boolean }

export default function DailyPage() {
  const { getToken, configured, ready } = useAuth();
  const [d, setD] = useState<Daily | null>(null);
  const [left, setLeft] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!ready || !configured) return;
    (async () => { try { setD(await api<Daily>('/api/daily', { token: await getToken() })); } catch { setErr('Could not load today\'s challenge.'); } })();
  }, [ready, configured, getToken]);

  useEffect(() => {
    if (!d) return;
    const tick = () => {
      const ms = Math.max(0, new Date(d.resetsAt).getTime() - Date.now());
      setLeft(`${Math.floor(ms / 3.6e6)} h ${Math.floor((ms % 3.6e6) / 6e4)} min`);
    };
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, [d]);

  const g = d ? getGame(d.game) : null;
  return (
    <main className="mx-auto max-w-[1100px] px-4 sm:px-5 pb-16">
      <TopNav />
      <h1 className="mb-2 mt-5 font-display text-3xl sm:mt-10 sm:text-5xl font-bold leading-none">Daily challenge</h1>
      <p className="mb-8 max-w-[56ch] text-t2">One game a day, the same challenge for everyone, one ranked attempt. Resets at midnight UTC.</p>
      {!configured && <p className="text-t2">The daily challenge needs the server to be connected.</p>}
      {err && <p className="text-t2">{err}</p>}
      {d && g && (
        <section className="pop-in max-w-[560px] rounded border border-line bg-ink-900 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <GameGlyph id={g.id} className={`h-10 w-10 ${HUE_CLASS[g.id]}`} />
            <div><div className="text-sm text-t2">Today</div><div className="font-display text-3xl font-bold leading-none sm:text-4xl">{g.name}</div></div>
          </div>
          <p className="mt-3 text-t2">{g.measure}</p>
          <p className="mt-4 text-sm text-t2">Resets in <span className="font-mono text-t1">{left}</span></p>
          <div className="mt-5 flex flex-wrap gap-3">
            {d.played ? <span className="inline-flex h-11 items-center text-t2">You have played today's attempt.</span> : <Link href={`/play/${g.id}?mode=daily`} className={btnPrimary}>Play today's challenge</Link>}
            <Link href="/leaderboards?board=daily" className={btnSecondary}>Daily leaderboard</Link>
          </div>
        </section>
      )}
    </main>
  );
}
