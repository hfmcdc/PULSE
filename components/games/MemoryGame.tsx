'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AudioKit } from '@/lib/audio';
import { ChallengeBanner, ChallengeButton } from '@/components/Challenge';
import { ServerPanel } from './ui';
import { useGame } from './useGame';
import { MAX_LEN, START_LEN, memoryEngine } from '@/lib/games/memory/engine';
import type { Mode, RunInput } from '@/lib/games/types';

type Phase = 'intro' | 'countdown' | 'playing' | 'result';
interface Run { seed: string; seq: number[]; inputs: RunInput[]; t0: number; len: number; pos: number; over: boolean }
interface Outcome { score: number; rating: number; avgGap: number; prev: number | null }

const PB_KEY = 'pulse.memory.best';
const MUTE_KEY = 'pulse.muted';
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };

export default function MemoryGame({ mode = 'ranked' }: { mode?: Mode }) {
  const net = useGame('memory', mode);
  const [phase, setPhase] = useState<Phase>('intro');
  const [count, setCount] = useState(3);
  const [status, setStatus] = useState<'Watch' | 'Repeat'>('Watch');
  const [len, setLen] = useState(START_LEN);
  const [lit, setLit] = useState<number | null>(null);
  const [bad, setBad] = useState<number | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const run = useRef<Run | null>(null);
  const runId = useRef(0);
  const accept = useRef(false);
  const audio = useRef<AudioKit>(new AudioKit());
  const tapRef = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const b = parseInt(read(PB_KEY) ?? '', 10);
    setBest(Number.isFinite(b) ? b : null);
    const m = read(MUTE_KEY) === '1';
    setMuted(m);
    audio.current.muted = m;
    return () => { runId.current++; };
  }, []);

  const allow = (v: boolean) => { accept.current = v; setEnabled(v); };

  async function round(id: number) {
    const r = run.current;
    if (!r || id !== runId.current || r.over) return;
    allow(false);
    r.pos = 0;
    setStatus('Watch');
    setLen(r.len);
    await sleep(600);
    const step = Math.floor((r.len - START_LEN) / 3);
    const on = Math.max(260, 520 - step * 30);
    const gap = Math.max(120, 220 - step * 15);
    for (let k = 0; k < r.len; k++) {
      if (id !== runId.current) return;
      const c = r.seq[k];
      audio.current.tone(c);
      setLit(c);
      await sleep(on);
      setLit(null);
      await sleep(gap);
    }
    if (id !== runId.current) return;
    setStatus('Repeat');
    allow(true);
  }

  async function start() {
    audio.current.unlock();
    const id = ++runId.current;
    const seed = await net.begin();
    if (id !== runId.current) return;
    run.current = { seed, seq: memoryEngine.sequence(seed), inputs: [], t0: 0, len: START_LEN, pos: 0, over: false };
    setOutcome(null);
    setPhase('countdown');
    for (let n = 3; n > 0; n--) {
      setCount(n);
      await sleep(700);
      if (id !== runId.current) return;
    }
    setPhase('playing');
    run.current.t0 = performance.now();
    await round(id);
  }

  function finish() {
    const r = run.current;
    if (!r) return;
    const res = memoryEngine.replay(r.seed, r.inputs);
    void net.submit(r.inputs); // the server replays the same inputs and decides the official score
    const prev = best;
    if (res.valid && res.score > 0 && (prev === null || res.score > prev)) {
      write(PB_KEY, String(res.score));
      setBest(res.score);
    }
    setOutcome({ score: res.score, rating: res.rating, avgGap: res.summary.avgGapMs ?? 0, prev });
    setPhase('result');
  }

  async function tap(i: number) {
    const r = run.current;
    if (!r || r.over || !accept.current) return;
    const id = runId.current;
    r.inputs.push({ t: Math.round(performance.now() - r.t0), k: 'tap', v: i });
    if (i !== r.seq[r.pos]) {
      r.over = true;
      allow(false);
      audio.current.buzz();
      setBad(i);
      await sleep(500);
      setBad(null);
      if (id === runId.current) finish();
      return;
    }
    audio.current.tone(i, 0.16);
    setLit(i);
    setTimeout(() => setLit((cur) => (cur === i ? null : cur)), 140);
    r.pos++;
    if (r.pos === r.len) {
      r.len++;
      allow(false);
      if (r.len > MAX_LEN) {
        r.over = true;
        await sleep(300);
        if (id === runId.current) finish();
        return;
      }
      await sleep(500);
      void round(id);
    }
  }
  tapRef.current = tap;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') tapRef.current(Number(e.key) - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    audio.current.muted = m;
    write(MUTE_KEY, m ? '1' : '0');
  };

  const delta = (() => {
    if (!outcome) return null;
    const { score, prev } = outcome;
    if (prev === null) return { text: score > 0 ? 'First result recorded.' : 'No steps completed.', tone: 'text-t2' };
    if (score > prev) return { text: `New best. ${score - prev} more than before.`, tone: 'text-success' };
    if (score === prev) return { text: 'Matched your best.', tone: 'text-t2' };
    return { text: `${prev - score} short of your best (${prev}).`, tone: 'text-t2' };
  })();

  const btn = 'inline-flex h-10 items-center rounded px-4 text-sm font-semibold transition-[background-color,transform] duration-100 active:scale-[0.97] sm:h-11 sm:px-5 sm:text-base motion-reduce:active:scale-100';

  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] sm:px-5">
      <div className="flex items-center justify-between gap-2 py-2 sm:gap-3 sm:py-3.5">
        <Link href="/" className={`${btn} text-t2 hover:bg-ink-800 hover:text-t1`}>Exit</Link>
        <span className="font-display text-sm font-bold tracking-[0.08em] text-memory sm:text-lg sm:tracking-[0.06em]">MEMORY</span>
        <button onClick={toggleMute} aria-pressed={muted} className={`${btn} text-t2 hover:bg-ink-800 hover:text-t1`}>
          {muted ? 'Sound off' : 'Sound on'}
        </button>
      </div>

      <ChallengeBanner />

      {phase === 'intro' && (
        <section className="pop-in mx-auto my-4 max-w-[560px] rounded border border-line bg-ink-900 p-5 sm:my-6 sm:p-6">
          <h1 className="mb-2 font-display text-2xl font-bold leading-tight sm:mb-3 sm:text-3xl">Repeat the sequence</h1>
          <p className="text-t2">Watch the cells light up, then tap them in the same order. Each round adds one step. One mistake ends the run.</p>
          <ol className="my-4 list-decimal space-y-1.5 pl-5 text-t2">
            <li>Watch the sequence. It starts at 3 steps.</li>
            <li>Tap the cells in order, or press keys 1 to 9.</li>
            <li>Your score is the longest sequence you complete.</li>
          </ol>
          <div className="mb-1 mt-5 flex justify-between text-sm text-t2">
            <span>Personal best</span>
            <span className="font-mono">{best === null ? 'None yet' : `${best} steps`}</span>
          </div>
          <button onClick={start} className={`${btn} mt-5 bg-signal text-ink-950 hover:bg-[#d4ff66]`}>Start</button>
        </section>
      )}

      {phase === 'countdown' && (
        <div className="grid place-items-center py-24" aria-live="assertive">
          <span className="font-mono text-[72px] leading-none sm:text-[96px]">{count}</span>
        </div>
      )}

      {phase === 'playing' && (
        <div className="grid place-items-center pb-10 pt-2">
          <div className="mb-5 flex w-[min(92vw,380px)] items-baseline justify-between">
            <span className="text-lg font-semibold">{status}</span>
            <span className="font-mono text-3xl">{len}</span>
          </div>
          <div role="group" aria-label="Memory cells" className="grid aspect-square w-[min(92vw,380px)] grid-cols-3 gap-2.5">
            {Array.from({ length: 9 }, (_, i) => (
              <button
                key={i}
                disabled={!enabled}
                aria-label={`Cell ${i + 1}`}
                onPointerDown={(e) => { e.preventDefault(); void tap(i); }}
                className={`rounded border font-mono text-sm transition-colors duration-100 ease-pulse motion-reduce:transition-none ${
                  bad === i
                    ? 'border-danger bg-danger text-ink-950'
                    : lit === i
                    ? 'border-memory bg-memory text-ink-950 shadow-[0_0_28px_rgba(167,139,250,0.45)] motion-reduce:shadow-none'
                    : 'border-line bg-ink-800 text-t3 enabled:active:bg-ink-700'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <p className="mt-5 text-center text-[13px] text-t3">Keys 1 to 9 match the grid, left to right, top to bottom.</p>
        </div>
      )}

      {phase === 'result' && outcome && delta && (
        <section className="pop-in mx-auto my-4 max-w-[560px] rounded border border-line bg-ink-900 p-5 sm:my-6 sm:p-6">
          <div className="text-sm text-t2">Longest sequence</div>
          <div className="my-2 font-mono text-[clamp(56px,16vw,112px)] font-medium leading-none tracking-tight">
            {outcome.score}<span className="ml-2 text-[0.28em] tracking-normal text-t2">steps</span>
          </div>
          <div className={`font-mono text-[15px] ${delta.tone}`}>{delta.text}</div>
          <div className="my-5 flex gap-8 text-sm text-t2">
            <div><b className="block font-mono text-[22px] font-medium text-t1">{outcome.rating}</b>Memory rating</div>
            <div><b className="block font-mono text-[22px] font-medium text-t1">{outcome.avgGap || '-'}</b>Avg tap gap, ms</div>
          </div>
          <ServerPanel s={net.server} />
          <ChallengeButton score={outcome.score} />
          <div className="flex flex-wrap gap-3">
            <button autoFocus onClick={start} className={`${btn} bg-signal text-ink-950 hover:bg-[#d4ff66]`}>Play again</button>
            <Link href="/" className={`${btn} text-t2 hover:bg-ink-800 hover:text-t1`}>Back to games</Link>
          </div>
        </section>
      )}
    </main>
  );
}
