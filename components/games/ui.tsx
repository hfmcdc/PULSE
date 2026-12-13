'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BadgeCelebration } from '@/components/BadgeCelebration';
import { ChallengeBanner, ChallengeButton } from '@/components/Challenge';
import type { ServerState } from '@/lib/api';

export const btn = 'inline-flex h-10 items-center justify-center rounded px-4 text-sm font-semibold transition-[background-color,transform] duration-100 active:scale-[0.97] sm:h-11 sm:px-5 sm:text-base motion-reduce:active:scale-100';
export const btnPrimary = `${btn} bg-signal text-ink-950 hover:bg-[#d4ff66]`;
export const btnGhost = `${btn} text-t2 hover:bg-ink-800 hover:text-t1`;
export const btnSecondary = `${btn} border border-line bg-ink-800 text-t1 hover:bg-ink-700`;

export function Shell({ name, hue, muted, onMute, children }: { name: string; hue: string; muted: boolean; onMute: () => void; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] sm:px-5">
      <div className="flex items-center justify-between gap-2 py-2 sm:gap-3 sm:py-3.5">
        <Link href="/" className={btnGhost}>Exit</Link>
        <span className={`font-display text-sm font-bold tracking-[0.08em] sm:text-lg sm:tracking-[0.06em] ${hue}`}>{name}</span>
        <button onClick={onMute} aria-pressed={muted} className={btnGhost}>{muted ? 'Sound off' : 'Sound on'}</button>
      </div>
      <ChallengeBanner />
      {children}
    </main>
  );
}

export function Intro({ title, blurb, steps, best, unit, onStart }: { title: string; blurb: string; steps: string[]; best: number | null; unit: string; onStart: () => void }) {
  return (
    <section className="pop-in mx-auto my-4 max-w-[560px] rounded border border-line bg-ink-900 p-5 sm:my-6 sm:p-6">
      <h1 className="mb-2 font-display text-2xl font-bold leading-tight sm:mb-3 sm:text-3xl">{title}</h1>
      <p className="text-t2">{blurb}</p>
      <ol className="my-4 list-decimal space-y-1.5 pl-5 text-t2">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <div className="mb-1 mt-5 flex justify-between text-sm text-t2">
        <span>Personal best</span>
        <span className="font-mono">{best === null ? 'None yet' : `${Number.isInteger(best) ? best : best.toFixed(1)} ${unit}`}</span>
      </div>
      <button onClick={onStart} className={`${btnPrimary} mt-5`}>Start</button>
    </section>
  );
}

export function Countdown({ n }: { n: number }) {
  return <div className="grid place-items-center py-20 sm:py-24" aria-live="assertive"><span className="font-mono text-[72px] leading-none sm:text-[96px]">{n}</span></div>;
}

export function Result({ label, big, unit, delta, facts, onAgain, note, extra }: {
  label: string; big: string; unit: string; delta: { text: string; tone: string };
  facts: { value: string | number; label: string }[]; onAgain: () => void; note?: string; extra?: ReactNode;
}) {
  return (
    <section className="pop-in mx-auto my-4 max-w-[560px] rounded border border-line bg-ink-900 p-5 sm:my-6 sm:p-6">
      <div className="text-sm text-t2">{label}</div>
      <div className="my-2 font-mono text-[clamp(56px,16vw,104px)] font-medium leading-none tracking-tight">
        {big}<span className="ml-2 text-[0.28em] tracking-normal text-t2">{unit}</span>
      </div>
      <div className={`font-mono text-[15px] ${delta.tone}`}>{delta.text}</div>
      <div className="my-5 flex flex-wrap gap-x-8 gap-y-3 text-sm text-t2">
        {facts.map((f) => (<div key={f.label}><b className="block font-mono text-[22px] font-medium text-t1">{f.value}</b>{f.label}</div>))}
      </div>
      {note && <p className="mb-4 text-sm text-t3">{note}</p>}
      {extra}
      <ChallengeButton score={Number(big)} />
      <div className="flex flex-wrap gap-3">
        <button autoFocus onClick={onAgain} className={btnPrimary}>Play again</button>
        <Link href="/" className={btnGhost}>Back to games</Link>
      </div>
    </section>
  );
}

const ERRORS: Record<string, string> = {
  daily_already_played: "You already played today's daily challenge. This run is practice only.",
  not_todays_game: "This is not today's daily game. This run is practice only.",
  replay_invalid: 'This run could not be verified, so it was not counted.',
  session_expired: 'This run took too long to submit and was not counted.',
  rate_limited: 'Too many runs in a short time. Wait a moment.',
};

export function ServerPanel({ s }: { s: ServerState }) {
  if (s.status === 'idle') return null;
  const box = 'mb-5 rounded border border-line bg-ink-800 p-4 text-sm';
  if (s.status === 'pending') return <div className={`${box} text-t2`} aria-live="polite">Verifying your run with the server...</div>;
  if (s.status === 'offline') return <div className={`${box} text-t2`}>Saved on this device only. The server was not reachable.</div>;
  if (s.status === 'error') return <div className={`${box} text-t2`}>{ERRORS[s.message] ?? 'Could not reach the server. Your score is saved on this device.'}</div>;
  const d = s.data;
  const board = d.rank ? (d.rank.board.startsWith('daily-') ? 'daily' : d.rank.board) : '';
  return (
    <div className={`${box} space-y-1.5`} aria-live="polite">
      {d.status === 'flagged' && <p className="text-t2">This run was held for review and is not counted on leaderboards.</p>}
      {d.status === 'verified' && d.xp.total > 0 && (
        <p className="text-t1"><span className="font-mono">+{d.xp.total} XP</span><span className="text-t2">. Level {d.level.after}{d.level.after > d.level.before ? ', level up' : `, ${d.level.toNext} XP to next`}.</span></p>
      )}
      {d.status === 'verified' && d.xp.total === 0 && d.unranked && <p className="text-t2">Accuracy was too low to count. No XP.</p>}
      {d.status === 'verified' && d.streak.current > 0 && <p className="text-t2">Streak: {d.streak.current} day{d.streak.current > 1 ? 's' : ''}.</p>}
      {d.rank && d.rank.eligible && <p className="text-t1">Rank <span className="font-mono">#{d.rank.position}</span> on the {board} leaderboard.</p>}
      {d.rank && !d.rank.eligible && (
        <p className="text-t2">You would rank <span className="font-mono text-t1">#{d.rank.position}</span> on the {board} leaderboard. <a href="/sign-in" className="text-signal underline">Create an account</a> to appear on it.</p>
      )}
      {d.unlocked.length > 0 && <p className="text-t1">Unlocked: {d.unlocked.map((a) => a.name).join(', ')}.</p>}
      {d.unlocked.length > 0 && <BadgeCelebration ids={d.unlocked.map((a) => a.id)} />}
    </div>
  );
}
