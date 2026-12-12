'use client';
import { useEffect, useRef, useState } from 'react';
import { DURATION_MS, logicEngine, puzzle } from '@/lib/games/logic/engine';
import type { Mode, RunInput } from '@/lib/games/types';
import { btnSecondary, Countdown, Intro, Result, ServerPanel, Shell } from './ui';
import { sleep, useGame } from './useGame';

type Phase = 'intro' | 'countdown' | 'playing' | 'result';
interface Run { seed: string; inputs: RunInput[]; t0: number; n: number; over: boolean }

export default function LogicGame({ mode = 'ranked' }: { mode?: Mode }) {
  const { meta, best, muted, toggleMute, audio, record, begin, submit, server } = useGame('logic', mode);
  const [phase, setPhase] = useState<Phase>('intro');
  const [count, setCount] = useState(3);
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(DURATION_MS);
  const [flash, setFlash] = useState<'ok' | 'no' | null>(null);
  const [out, setOut] = useState<{ score: number; rating: number; solved: number; accuracy: number; tier: number; delta: { text: string; tone: string } } | null>(null);
  const run = useRef<Run | null>(null);
  const runId = useRef(0);
  const answerRef = useRef<(v: number | 'skip') => void>(() => {});

  useEffect(() => () => { runId.current++; }, []);

  function answer(v: number | 'skip') {
    const r = run.current;
    if (!r || r.over || phase !== 'playing') return;
    const t = performance.now() - r.t0;
    if (t >= DURATION_MS) return;
    const p = puzzle(r.seed, r.n);
    r.inputs.push(v === 'skip' ? { t: Math.round(t), k: 'skip' } : { t: Math.round(t), k: 'answer', v });
    if (v !== 'skip') {
      const ok = v === p.answerIndex;
      setFlash(ok ? 'ok' : 'no');
      setTimeout(() => setFlash(null), 160);
      audio.current.tone(ok ? 5 : 0, 0.12);
    }
    r.n++;
    setN(r.n);
    setScore(logicEngine.replay(r.seed, r.inputs).score);
  }
  answerRef.current = answer;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '4') answerRef.current(Number(e.key) - 1);
      else if (e.key.toLowerCase() === 's') answerRef.current('skip');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  async function start() {
    audio.current.unlock();
    const id = ++runId.current;
    const seed = await begin();
    if (id !== runId.current) return;
    run.current = { seed, inputs: [], t0: 0, n: 0, over: false };
    setN(0); setScore(0); setLeft(DURATION_MS); setPhase('countdown');
    for (let k = 3; k > 0; k--) { setCount(k); await sleep(700); if (id !== runId.current) return; }
    run.current.t0 = performance.now();
    setPhase('playing');
    const tick = setInterval(() => {
      if (id !== runId.current) { clearInterval(tick); return; }
      const remaining = DURATION_MS - (performance.now() - run.current!.t0);
      if (remaining <= 0) { clearInterval(tick); finish(); } else setLeft(remaining);
    }, 100);
  }

  function finish() {
    const r = run.current!;
    r.over = true;
    const res = logicEngine.replay(r.seed, r.inputs);
    void submit(r.inputs);
    const delta = record(res.score, res.valid);
    setOut({ score: res.score, rating: res.rating, solved: res.summary.solved ?? 0, accuracy: res.summary.accuracy ?? 0, tier: res.summary.tier ?? 1, delta });
    setPhase('result');
  }

  const p = run.current && phase === 'playing' ? puzzle(run.current.seed, n) : null;

  return (
    <Shell name="LOGIC" hue="text-logic" muted={muted} onMute={toggleMute}>
      {phase === 'intro' && (
        <Intro title="Find the rule" blurb="You have 90 seconds. Each puzzle shows a sequence with the next number missing. Choose it."
          steps={['Pick the number that continues the sequence.', 'Harder rules appear as you go. Correct answers within 5 seconds earn a bonus.', 'A wrong answer costs 5 points. Skipping costs nothing.']}
          best={best} unit={meta.unit} onStart={start} />
      )}
      {phase === 'countdown' && <Countdown n={count} />}
      {phase === 'playing' && p && (
        <div className="mx-auto max-w-[520px] pb-10">
          <div className="mb-2 flex items-baseline justify-between"><span className="font-mono text-2xl">{score}<span className="ml-1 text-sm text-t2">points</span></span><span className="font-mono text-lg text-t2">{Math.ceil(left / 1000)} s</span></div>
          <div className="mb-8 h-1 overflow-hidden rounded-sm bg-ink-700"><div className="h-full bg-logic" style={{ width: `${(left / DURATION_MS) * 100}%` }} /></div>
          <div className={`mb-8 flex flex-wrap items-center justify-center gap-3 rounded border bg-ink-900 px-4 py-10 font-mono text-3xl transition-colors duration-100 ${flash === 'ok' ? 'border-success' : flash === 'no' ? 'border-danger' : 'border-line'}`} aria-live="polite">
            {p.terms.map((t, i) => <span key={i}>{t}</span>)}
            <span className="text-logic">?</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {p.options.map((o, i) => (
              <button key={`${n}-${i}`} onPointerDown={(e) => { e.preventDefault(); answer(i); }} className="h-16 rounded border border-line bg-ink-800 font-mono text-2xl transition-colors duration-100 hover:bg-ink-700 active:bg-ink-700">
                <span className="mr-3 text-xs text-t3">{i + 1}</span>{o}
              </button>
            ))}
          </div>
          <div className="mt-4 flex justify-center"><button onPointerDown={(e) => { e.preventDefault(); answer('skip'); }} className={btnSecondary}>Skip (S)</button></div>
        </div>
      )}
      {phase === 'result' && out && (
        <Result label="Points in 90 seconds" big={String(out.score)} unit="points" delta={out.delta}
          facts={[{ value: out.rating, label: 'Logic rating' }, { value: out.solved, label: 'Solved' }, { value: `${out.accuracy}%`, label: 'Accuracy' }, { value: out.tier, label: 'Top tier' }]} onAgain={start} extra={<ServerPanel s={server} />} />
      )}
    </Shell>
  );
}
