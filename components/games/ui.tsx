'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';

export const btn = 'inline-flex h-11 items-center justify-center rounded px-5 font-semibold transition-colors duration-100';
export const btnPrimary = `${btn} bg-signal text-ink-950 hover:bg-[#d4ff66]`;
export const btnGhost = `${btn} text-t2 hover:bg-ink-800 hover:text-t1`;
export const btnSecondary = `${btn} border border-line bg-ink-800 text-t1 hover:bg-ink-700`;

export function Shell({ name, hue, muted, onMute, children }: { name: string; hue: string; muted: boolean; onMute: () => void; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-[1100px] px-5 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
      <div className="flex items-center justify-between gap-3 py-3.5">
        <Link href="/" className={btnGhost}>Exit</Link>
        <span className={`font-display text-lg font-bold tracking-[0.06em] ${hue}`}>{name}</span>
        <button onClick={onMute} aria-pressed={muted} className={btnGhost}>{muted ? 'Sound off' : 'Sound on'}</button>
      </div>
      {children}
    </main>
  );
}

export function Intro({ title, blurb, steps, best, unit, onStart }: { title: string; blurb: string; steps: string[]; best: number | null; unit: string; onStart: () => void }) {
  return (
    <section className="mx-auto my-6 max-w-[560px] rounded border border-line bg-ink-900 p-6">
      <h1 className="mb-3 font-display text-3xl font-bold leading-tight">{title}</h1>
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
  return <div className="grid place-items-center py-24" aria-live="assertive"><span className="font-mono text-[96px] leading-none">{n}</span></div>;
}

export function Result({ label, big, unit, delta, facts, onAgain, note }: {
  label: string; big: string; unit: string; delta: { text: string; tone: string };
  facts: { value: string | number; label: string }[]; onAgain: () => void; note?: string;
}) {
  return (
    <section className="mx-auto my-6 max-w-[560px] rounded border border-line bg-ink-900 p-6">
      <div className="text-sm text-t2">{label}</div>
      <div className="my-2 font-mono text-[clamp(64px,15vw,104px)] font-medium leading-none tracking-tight">
        {big}<span className="ml-2 text-[0.28em] tracking-normal text-t2">{unit}</span>
      </div>
      <div className={`font-mono text-[15px] ${delta.tone}`}>{delta.text}</div>
      <div className="my-5 flex flex-wrap gap-x-8 gap-y-3 text-sm text-t2">
        {facts.map((f) => (<div key={f.label}><b className="block font-mono text-[22px] font-medium text-t1">{f.value}</b>{f.label}</div>))}
      </div>
      {note && <p className="mb-4 text-sm text-t3">{note}</p>}
      <div className="flex flex-wrap gap-3">
        <button autoFocus onClick={onAgain} className={btnPrimary}>Play again</button>
        <Link href="/" className={btnGhost}>Back to games</Link>
      </div>
    </section>
  );
}
