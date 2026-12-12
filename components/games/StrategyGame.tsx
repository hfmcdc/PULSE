'use client';
import { useEffect, useRef, useState } from 'react';
import { DURATION_MS, PICKS, SIZE, grid, pointsFor, sameLine, strategyEngine, type Cell } from '@/lib/games/strategy/engine';
import type { Mode, RunInput } from '@/lib/games/types';
import { Countdown, Intro, Result, ServerPanel, Shell } from './ui';
import { sleep, useGame } from './useGame';

type Phase = 'intro' | 'countdown' | 'playing' | 'result';

export default function StrategyGame({ mode = 'ranked' }: { mode?: Mode }) {
  const { meta, best, muted, toggleMute, audio, record, begin, submit, server } = useGame('strategy', mode);
  const [phase, setPhase] = useState<Phase>('intro');
  const [count, setCount] = useState(3);
  const [cells, setCells] = useState<Cell[]>([]);
  const [picks, setPicks] = useState<number[]>([]);
  const [left, setLeft] = useState(DURATION_MS);
  const [out, setOut] = useState<{ score: number; rating: number; points: number; optimal: number; delta: { text: string; tone: string } } | null>(null);
  const seed = useRef('');
  const inputs = useRef<RunInput[]>([]);
  const t0 = useRef(0);
  const runId = useRef(0);
  const over = useRef(false);

  useEffect(() => () => { runId.current++; }, []);

  function pick(c: number) {
    if (phase !== 'playing' || over.current) return;
    const last = picks[picks.length - 1];
    if (picks.includes(c) || (picks.length > 0 && !sameLine(last, c))) return;
    const t = performance.now() - t0.current;
    if (t >= DURATION_MS) return;
    inputs.current.push({ t: Math.round(t), k: 'pick', v: c });
    audio.current.tone(c % 9, 0.14);
    const next = [...picks, c];
    setPicks(next);
    if (next.length === PICKS) { over.current = true; setTimeout(finish, 450); }
  }

  async function start() {
    audio.current.unlock();
    const id = ++runId.current;
    seed.current = await begin();
    if (id !== runId.current) return;
    setCells(grid(seed.current));
    inputs.current = []; over.current = false;
    setPicks([]); setLeft(DURATION_MS); setPhase('countdown');
    for (let k = 3; k > 0; k--) { setCount(k); await sleep(700); if (id !== runId.current) return; }
    t0.current = performance.now();
    setPhase('playing');
    const tick = setInterval(() => {
      if (id !== runId.current || over.current) { clearInterval(tick); return; }
      const remaining = DURATION_MS - (performance.now() - t0.current);
      if (remaining <= 0) { clearInterval(tick); over.current = true; finish(); } else setLeft(remaining);
    }, 100);
  }

  function finish() {
    const res = strategyEngine.replay(seed.current, inputs.current);
    void submit(inputs.current);
    const delta = record(res.score, res.valid);
    setOut({ score: res.score, rating: res.rating, points: res.summary.points ?? 0, optimal: res.summary.optimal ?? 0, delta });
    setPhase('result');
  }

  const points = cells.length ? pointsFor(cells, picks) : 0;
  const last = picks.length ? picks[picks.length - 1] : -1;
  const doubling = last >= 0 && cells[last]?.d;

  return (
    <Shell name="STRATEGY" hue="text-strategy" muted={muted} onMute={toggleMute}>
      {phase === 'intro' && (
        <Intro title="Plan seven picks" blurb="Choose cells to score the most points. Your result is the percentage of the best possible score."
          steps={['Your first pick can be any cell.', 'Each next pick must be an unused cell in the same row or column as your last pick.', 'Red numbers subtract. A x2 cell doubles your next pick, even a negative one.']}
          best={best} unit={meta.unit} onStart={start} />
      )}
      {phase === 'countdown' && <Countdown n={count} />}
      {phase === 'playing' && (
        <div className="mx-auto max-w-[460px] pb-10">
          <div className="mb-2 flex items-baseline justify-between"><span className="font-mono text-2xl">{points}<span className="ml-1 text-sm text-t2">points</span></span><span className="text-sm text-t2">Pick {Math.min(picks.length + 1, PICKS)} of {PICKS}</span><span className="font-mono text-lg text-t2">{Math.ceil(left / 1000)} s</span></div>
          <div className="mb-4 h-1 overflow-hidden rounded-sm bg-ink-700"><div className="h-full bg-strategy" style={{ width: `${(left / DURATION_MS) * 100}%` }} /></div>
          <div className="mb-3 h-5 text-sm text-strategy" aria-live="polite">{doubling && picks.length < PICKS ? 'Your next pick scores double.' : ''}</div>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }} role="group" aria-label="Number grid">
            {cells.map((c, i) => {
              const order = picks.indexOf(i);
              const used = order >= 0;
              const ok = !used && (picks.length === 0 || sameLine(last, i));
              return (
                <button key={i} disabled={!ok} onPointerDown={(e) => { e.preventDefault(); pick(i); }} aria-label={`Cell ${i + 1}, value ${c.v}${c.d ? ', doubles next pick' : ''}`}
                  className={`relative aspect-square rounded border font-mono text-xl transition-colors duration-100 ${used ? 'border-strategy bg-strategy text-ink-950' : ok ? 'border-strategy/60 bg-ink-800 hover:bg-ink-700' : 'border-line bg-ink-900 text-t3'} ${!used && c.v < 0 ? 'text-danger' : ''}`}>
                  {c.v}
                  {c.d && <span className={`absolute bottom-0.5 right-1 text-[10px] ${used ? 'text-ink-950' : 'text-strategy'}`}>x2</span>}
                  {used && <span className="absolute left-1 top-0.5 text-[10px]">{order + 1}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
      {phase === 'result' && out && (
        <Result label="Of the best possible score" big={out.score.toFixed(1)} unit="%" delta={out.delta}
          facts={[{ value: out.rating, label: 'Strategy rating' }, { value: out.points, label: 'Your points' }, { value: out.optimal, label: 'Best possible' }]} onAgain={start} extra={<ServerPanel s={server} />} />
      )}
    </Shell>
  );
}
