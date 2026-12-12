'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { TopNav } from '@/components/TopNav';
import { api } from '@/lib/api';
import { GAMES, getGame } from '@/lib/games/registry';

interface Row { rank: number; name: string; level: number; score: number; you: boolean }
interface Board { board: string; lowerIsBetter: boolean; rows: Row[]; me: { rank: number; score: number } | null }

const TABS = [{ id: 'global', label: 'Global' }, { id: 'daily', label: 'Daily' }, ...GAMES.map((g) => ({ id: g.id, label: g.name }))];
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export default function Leaderboards() {
  const { getToken, ready, configured } = useAuth();
  const [tab, setTab] = useState('global');
  const [data, setData] = useState<Board | null>(null);
  const [dailyGame, setDailyGame] = useState<string | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('board');
    if (q && TABS.some((t) => t.id === q)) setTab(q);
  }, []);

  useEffect(() => {
    if (!ready || !configured) return;
    let live = true;
    setState('loading');
    (async () => {
      try {
        const token = await getToken();
        const b = await api<Board>(`/api/leaderboards/${tab}`, { token });
        if (tab === 'daily') setDailyGame((await api<{ game: string }>('/api/daily')).game);
        if (live) { setData(b); setState('ok'); }
      } catch { if (live) setState('error'); }
    })();
    return () => { live = false; };
  }, [tab, ready, configured, getToken]);

  const unit = tab === 'global' ? 'rating' : (getGame(tab === 'daily' ? dailyGame ?? '' : tab)?.unit ?? '');

  return (
    <main className="mx-auto max-w-[1100px] px-4 sm:px-5 pb-16">
      <TopNav />
      <h1 className="mb-6 mt-5 font-display text-3xl sm:mt-10 sm:text-5xl font-bold leading-none">Leaderboards</h1>
      <div role="tablist" className="mb-6 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`whitespace-nowrap px-3 py-3 text-sm font-semibold transition-colors sm:px-4 duration-100 ${tab === t.id ? 'border-b-2 border-signal text-t1' : 'text-t2 hover:text-t1'}`}>{t.label}</button>
        ))}
      </div>
      {!configured && <p className="text-t2">Leaderboards need the server to be connected.</p>}
      {configured && state === 'loading' && <p className="text-t2">Loading...</p>}
      {state === 'error' && <p className="text-t2">Could not load this leaderboard.</p>}
      {state === 'ok' && data && (
        <>
          {tab === 'global' && <p className="mb-4 text-sm text-t2">The global rating is the sum of your best rating in each game. Play all five to appear here.</p>}
          {data.rows.length === 0 ? (
            <p className="text-t2">Nobody is on this board yet. <Link href="/" className="text-signal underline">Set the first score.</Link></p>
          ) : (
            <ol className="max-w-[640px] border-t border-line">
              {data.rows.map((r) => (
                <li key={r.rank} className={`grid grid-cols-[40px_1fr_auto] items-center gap-3 border-b border-line px-2 py-3 ${r.you ? 'bg-ink-800' : ''}`}>
                  <span className="font-mono text-t3">{r.rank}</span>
                  <span className="truncate">{r.name}{r.you && <span className="ml-2 text-xs text-t2">you</span>}<span className="ml-2 text-xs text-t3">Lv {r.level}</span></span>
                  <span className="font-mono">{fmt(r.score)} <span className="text-xs text-t2">{unit}</span></span>
                </li>
              ))}
            </ol>
          )}
          {data.me && !data.rows.some((r) => r.you) && (
            <p className="mt-4 text-sm text-t2">Your rank: <span className="font-mono text-t1">#{data.me.rank}</span> with {fmt(data.me.score)} {unit}.</p>
          )}
        </>
      )}
    </main>
  );
}
