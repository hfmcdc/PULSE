'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { GameGlyph, HUE_CLASS } from '@/components/GameGlyph';
import { TopNav } from '@/components/TopNav';
import { GAMES, bestKey } from '@/lib/games/registry';
import { readNum } from '@/lib/storage';

export default function Profile() {
  const [bests, setBests] = useState<Record<string, number | null>>({});
  useEffect(() => { setBests(Object.fromEntries(GAMES.map((g) => [g.id, readNum(bestKey(g.id))]))); }, []);

  const ratings = GAMES.map((g) => (bests[g.id] == null ? null : g.ratingFor(bests[g.id] as number)));
  const complete = ratings.every((r) => r !== null);
  const total = ratings.reduce<number>((a, r) => a + (r ?? 0), 0);

  return (
    <main className="mx-auto max-w-[1100px] px-5 pb-16">
      <TopNav />
      <h1 className="mb-2 mt-10 font-display text-5xl font-bold leading-none">Your records</h1>
      <p className="mb-8 max-w-[56ch] text-t2">Saved on this device. Your PULSE rating is the sum of your best rating in each game, up to 5000.</p>

      <div className="mb-10 rounded border border-line bg-ink-900 p-6">
        <div className="text-sm text-t2">PULSE rating</div>
        <div className="font-mono text-[clamp(56px,12vw,96px)] font-medium leading-none tracking-tight">{complete ? total : '-'}<span className="ml-2 text-[0.28em] text-t2">/ 5000</span></div>
        {!complete && <p className="mt-3 text-sm text-t2">Play all five games to get your rating.</p>}
      </div>

      <ul className="border-t border-line">
        {GAMES.map((g, i) => (
          <li key={g.id} className="grid grid-cols-[40px_1fr_auto_auto] items-center gap-x-5 border-b border-line px-2 py-4">
            <GameGlyph id={g.id} className={`h-7 w-7 ${HUE_CLASS[g.id]}`} />
            <span className="font-display text-2xl font-bold">{g.name}</span>
            <span className="font-mono text-t1">{bests[g.id] == null ? 'Not played' : `${Number.isInteger(bests[g.id]!) ? bests[g.id] : bests[g.id]!.toFixed(1)} ${g.unit}`}</span>
            <span className="w-16 text-right font-mono text-t2">{ratings[i] ?? '-'}</span>
          </li>
        ))}
      </ul>
      <Link href="/" className="mt-8 inline-flex h-11 items-center rounded border border-line bg-ink-800 px-5 font-semibold hover:bg-ink-700">Back to games</Link>
    </main>
  );
}
