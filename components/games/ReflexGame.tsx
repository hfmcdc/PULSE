'use client';
import { useEffect, useRef, useState } from 'react';
import { TRIALS, delays, reflexEngine } from '@/lib/games/reflex/engine';
import type { Mode, RunInput } from '@/lib/games/types';
import { Countdown, Intro, Result, ServerPanel, Shell } from './ui';
import { sleep, useGame } from './useGame';

type Phase = 'intro' | 'countdown' | 'playing' | 'result';
type Stage = 'wait' | 'go' | 'feedback';
interface Run { seed: string; d: number[]; inputs: RunInput[]; t0: number; trial: number; falses: number; go: boolean; stimT: number; busy: boolean; timer: ReturnType<typeof setTimeout> | null }

// Red while waiting, green to tap. The ring is a darker shade of the background.
const PANEL = {
  wait: { background: '#D32F2F', color: '#FFFFFF' },
  go: { background: '#22C55E', color: '#04210F' },
  feedback: { background: '#12151C', color: '#E8ECF2' },
};
const RING = { wait: '#8E1B1B', go: '#12793A', feedback: '#4B5563' };

export default function ReflexGame({ mode = 'ranked' }: { mode?: Mode }) {
  const { meta, best, muted, toggleMute, audio, record, begin, submit, server } = useGame('reflex', mode);
  const [phase, setPhase] = useState<Phase>('intro');
  const [count, setCount] = useState(3);
  const [stage, setStage] = useState<Stage>('wait');
  const [msg, setMsg] = useState('');
  const [trial, setTrial] = useState(0);
  const [out, setOut] = useState<{ score: number; rating: number; best: number; worst: number; times: number[]; delta: { text: string; tone: string } } | null>(null);
  const run = useRef<Run | null>(null);
  const runId = useRef(0);
  const tapRef = useRef<() => void>(() => {});
  const now = () => performance.now() - (run.current?.t0 ?? 0);

  useEffect(() => () => { runId.current++; if (run.current?.timer) clearTimeout(run.current.timer); }, []);

  function arm(id: number) {
    const r = run.current!;
    if (id !== runId.current) return;
    r.go = false; r.busy = false;
    setStage('wait'); setMsg('Wait for green');
    r.inputs.push({ t: Math.round(now()), k: 'arm', v: r.trial });
    r.timer = setTimeout(() => {
      if (id !== runId.current) return;
      setStage('go'); setMsg('Tap now');
      // Two frames: the clock starts only after green is really on the screen.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (id !== runId.current || r.busy) return;
        r.stimT = now();
        r.inputs.push({ t: Math.round(r.stimT), k: 'stimulus', v: r.trial });
        r.go = true; // taps before this point count as false starts
      }));
    }, r.d[r.trial]);
  }

  const times = useRef<number[]>([]);

  async function afterTrial(id: number, text: string) {
    const r = run.current!;
    r.busy = true; setStage('feedback'); setMsg(text);
    await sleep(1000);
    if (id !== runId.current) return;
    if (r.trial >= TRIALS) { finish(); return; }
    setTrial(r.trial);
    arm(id);
  }

  async function tap() {
    const r = run.current;
    if (!r || r.busy || phase !== 'playing') return;
    const id = runId.current;
    if (!r.go) {
      if (r.timer) clearTimeout(r.timer);
      r.inputs.push({ t: Math.round(now()), k: 'false', v: r.trial });
      r.falses++;
      if (r.falses >= 2) { times.current.push(500); r.trial++; r.falses = 0; await afterTrial(id, 'Too early again. This trial scores 500 ms.'); }
      else await afterTrial(id, 'Too early. Wait for the change.');
      return;
    }
    const t = now();
    r.go = false;
    r.inputs.push({ t: Math.round(t), k: 'react', v: r.trial });
    const rt = Math.round(t - r.stimT);
    times.current.push(rt);
    r.trial++; r.falses = 0;
    await afterTrial(id, `${rt} ms`);
  }
  tapRef.current = tap;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); tapRef.current(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  async function start() {
    audio.current.unlock();
    const id = ++runId.current;
    const seed = await begin();
    if (id !== runId.current) return;
    run.current = { seed, d: delays(seed), inputs: [], t0: 0, trial: 0, falses: 0, go: false, stimT: 0, busy: true, timer: null };
    times.current = [];
    setTrial(0); setPhase('countdown');
    for (let n = 3; n > 0; n--) { setCount(n); await sleep(700); if (id !== runId.current) return; }
    run.current.t0 = performance.now();
    setPhase('playing');
    arm(id);
  }

  function finish() {
    const r = run.current!;
    const res = reflexEngine.replay(r.seed, r.inputs);
    void submit(r.inputs);
    const delta = record(res.score, res.valid);
    setOut({ score: res.score, rating: res.rating, best: res.summary.best ?? 0, worst: res.summary.worst ?? 0, times: [...times.current], delta });
    setPhase('result');
  }

  return (
    <Shell name="REFLEX" hue="text-reflex" muted={muted} onMute={toggleMute}>
      {phase === 'intro' && (
        <Intro title="Tap when it turns green" blurb="Five trials. The screen is red while you wait. When it turns green, tap or press Space as fast as you can."
          steps={['Wait. The delay is random, between 1.5 and 4.5 seconds.', 'When it turns green, tap the panel or press Space.', 'Tapping early restarts the trial. A second early tap scores 500 ms.']}
          best={best} unit={meta.unit} onStart={start} />
      )}
      {phase === 'countdown' && <Countdown n={count} />}
      {phase === 'playing' && (
        <div className="grid place-items-center pb-8">
          <div className="mb-3 flex w-[min(92vw,420px)] justify-between text-sm text-t2"><span>Trial</span><span className="font-mono">{Math.min(trial + 1, TRIALS)} of {TRIALS}</span></div>
          <button onPointerDown={(e) => { e.preventDefault(); void tap(); }} aria-label="React"
            style={PANEL[stage]}
            className="grid h-[min(60vh,420px)] w-[min(92vw,420px)] touch-manipulation place-items-center rounded border border-line select-none">
            <div className="text-center">
              {/* The ring also closes on green, so the change can be seen without telling red from green. */}
              <svg viewBox="0 0 100 100" className="mx-auto h-40 w-40" fill="none" stroke={RING[stage]} strokeWidth="7" strokeLinecap="round" aria-hidden="true">
                {stage === 'go' ? <circle cx="50" cy="50" r="38" /> : <path d="M88 50a38 38 0 1 1-38-38" />}
                {stage === 'go' && <circle cx="50" cy="50" r="7" fill={RING.go} stroke="none" />}
              </svg>
              <div className="mt-4 font-mono text-2xl font-bold" aria-live="polite">{msg}</div>
            </div>
          </button>
        </div>
      )}
      {phase === 'result' && out && (
        <Result label="Average reaction time" big={String(out.score)} unit="ms" delta={out.delta}
          facts={[{ value: out.rating, label: 'Reflex rating' }, { value: out.best, label: 'Fastest, ms' }, { value: out.worst, label: 'Slowest, ms' }]}
          note={`Trials: ${out.times.join(', ')} ms`} onAgain={start} extra={<ServerPanel s={server} />} />
      )}
    </Shell>
  );
}
