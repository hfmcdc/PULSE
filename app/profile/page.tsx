'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Footer } from '@/components/Footer';
import { GameGlyph, HUE_CLASS } from '@/components/GameGlyph';
import { TopNav } from '@/components/TopNav';
import { api } from '@/lib/api';
import { GAMES, bestKey, getGame } from '@/lib/games/registry';
import { ACHIEVEMENTS } from '@/lib/server/achievements';
import { levelFromXp } from '@/lib/server/progress';
import { readNum } from '@/lib/storage';

interface Stat { best?: number; plays?: number; recentScores?: number[]; bestRating?: number }
interface Recent { id: string; game: string; mode: string; score: number; rating: number; xp: number; status: string; createdAt: string }
interface Data {
  exists: boolean; anonymous: boolean;
  user: { displayName: string; totalXP: number; ratings: Record<string, number>; totalRating: number; streak: { current: number; longest: number }; runs: number; dailiesDone: number; achievements: string[]; played: Record<string, number> } | null;
  stats: Record<string, Stat>; recent: Recent[];
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function Spark({ values, className }: { values: number[]; className: string }) {
  if (values.length < 2) return <span className="text-xs text-t3">Not enough runs</span>;
  const min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${28 - ((v - min) / span) * 24}`).join(' ');
  return <svg viewBox="0 0 100 30" className={`h-7 w-24 ${className}`} aria-hidden="true"><polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

export default function Profile() {
  const { ready, configured, getToken } = useAuth();
  const [data, setData] = useState<Data | null>(null);
  const [local, setLocal] = useState<Record<string, number | null>>({});
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');

  useEffect(() => { setLocal(Object.fromEntries(GAMES.map((g) => [g.id, readNum(bestKey(g.id))]))); }, []);
  useEffect(() => {
    if (!ready) return;
    if (!configured) { setState('error'); return; }
    (async () => { try { setData(await api<Data>('/api/profile', { token: await getToken() })); setState('ok'); } catch { setState('error'); } })();
  }, [ready, configured, getToken]);

  const u = data?.user ?? null;
  const lv = levelFromXp(u?.totalXP ?? 0);
  const have = new Set(u?.achievements ?? []);
  const bestOf = (id: string) => data?.stats[id]?.best ?? local[id] ?? null;
  const ratingOf = (id: string, g = getGame(id)!) => (data?.stats[id]?.bestRating ?? (bestOf(id) == null ? null : g.ratingFor(bestOf(id) as number)));
  const ratings = GAMES.map((g) => ratingOf(g.id, g));
  const complete = ratings.every((r) => r !== null);
  const total = ratings.reduce<number>((a, r) => a + (r ?? 0), 0);

  return (
    <main className="mx-auto max-w-[1100px] px-4 sm:px-5 pb-8">
      <TopNav />
      <h1 className="mb-2 mt-5 font-display text-3xl sm:mt-10 sm:text-5xl font-bold leading-none">{u?.displayName ?? 'Your records'}</h1>
      <Link href="/settings" className="mb-4 inline-block text-sm text-t2 underline md:hidden">Settings</Link>
      {state === 'error' && <p className="mb-6 text-t2">Showing records saved on this device. {configured ? 'The server could not be reached.' : 'The server is not connected.'}</p>}
      {data?.anonymous && <p className="mb-6 text-t2">You are a guest. <Link href="/sign-in" className="text-signal underline">Create an account</Link> to appear on leaderboards. Your progress is kept.</p>}

      <div className="mb-6 grid grid-cols-3 gap-2 sm:mb-8 sm:gap-4">
        <div className="rounded border border-line bg-ink-900 p-3 sm:p-5">
          <div className="text-sm text-t2">Level</div>
          <div className="font-mono text-3xl font-medium sm:text-5xl">{lv.level}</div>
          <div className="mt-3 h-1 overflow-hidden rounded-sm bg-ink-700"><div className="h-full bg-signal" style={{ width: `${(lv.into / (lv.into + lv.toNext)) * 100}%` }} /></div>
          <div className="mt-2 text-xs text-t2">{lv.toNext} XP to level {lv.level + 1}</div>
        </div>
        <div className="rounded border border-line bg-ink-900 p-3 sm:p-5">
          <div className="text-sm text-t2">PULSE rating</div>
          <div className="font-mono text-3xl font-medium sm:text-5xl">{complete ? total : '-'}<span className="ml-1 hidden text-base text-t2 sm:inline">/ 5000</span></div>
          {!complete && <div className="mt-2 hidden text-xs text-t2 sm:block">Play all five games to get your rating.</div>}
        </div>
        <div className="rounded border border-line bg-ink-900 p-3 sm:p-5">
          <div className="text-sm text-t2">Streak</div>
          <div className="font-mono text-3xl font-medium sm:text-5xl">{u?.streak.current ?? 0}<span className="ml-1 hidden text-base text-t2 sm:inline">days</span></div>
          <div className="mt-2 text-xs text-t2">Longest: {u?.streak.longest ?? 0} days</div>
        </div>
      </div>

      <h2 className="mb-2 font-display text-xl font-bold sm:mb-3 sm:text-2xl">Personal records</h2>
      <ul className="mb-10 border-t border-line">
        {GAMES.map((g) => {
          const b = bestOf(g.id);
          return (
            <li key={g.id} className="grid grid-cols-[32px_1fr_auto_auto] items-center gap-x-4 border-b border-line px-2 py-3">
              <GameGlyph id={g.id} className={`h-6 w-6 ${HUE_CLASS[g.id]}`} />
              <span className="font-display text-base font-bold sm:text-xl">{g.name}</span>
              <span className="hidden sm:block"><Spark values={data?.stats[g.id]?.recentScores ?? []} className={HUE_CLASS[g.id]} /></span>
              <span className="text-right font-mono">{b == null ? <span className="text-t3">Not played</span> : `${fmt(b)} ${g.unit}`}</span>
            </li>
          );
        })}
      </ul>

      <h2 className="mb-2 font-display text-xl font-bold sm:mb-3 sm:text-2xl">Achievements <span className="font-sans text-base font-normal text-t2">{have.size} of {ACHIEVEMENTS.length}</span></h2>
      <ul className="mb-10 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((a) => (
          <li key={a.id} className={`rounded border p-3 ${have.has(a.id) ? 'border-signal/60 bg-ink-900' : 'border-line bg-ink-950'}`}>
            <div className={`text-sm font-semibold ${have.has(a.id) ? 'text-t1' : 'text-t3'}`}>{a.name}</div>
            <div className="text-xs text-t2">{a.requirement}</div>
          </li>
        ))}
      </ul>

      <h2 className="mb-2 font-display text-xl font-bold sm:mb-3 sm:text-2xl">Recent runs</h2>
      {data?.recent?.length ? (
        <ul className="mb-10 border-t border-line">
          {data.recent.map((r) => {
            const g = getGame(r.game);
            return (
              <li key={r.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-x-4 border-b border-line px-2 py-3 text-sm">
                <span>{g?.name ?? r.game}<span className="ml-2 text-xs text-t3">{r.mode}{r.status === 'flagged' ? ', held for review' : ''}</span></span>
                <span className="font-mono">{fmt(r.score)} {g?.unit}</span>
                <span className="w-16 text-right font-mono text-t2">+{r.xp} XP</span>
              </li>
            );
          })}
        </ul>
      ) : <p className="mb-10 text-t2">No runs saved to your account yet.</p>}
      <Footer />
    </main>
  );
}
