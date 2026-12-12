'use client';
import { useEffect, useRef, useState } from 'react';
import { DURATION_MS, MIN_RANK_ACCURACY, speedEngine, text } from '@/lib/games/speed/engine';
import type { Mode, RunInput } from '@/lib/games/types';
import { Countdown, Intro, Result, ServerPanel, Shell } from './ui';
import { sleep, useGame } from './useGame';

type Phase = 'intro' | 'countdown' | 'playing' | 'result';

export default function SpeedGame({ mode = 'ranked' }: { mode?: Mode }) {
  const { meta, best, muted, toggleMute, audio, record, begin, submit, server } = useGame('speed', mode);
  const [phase, setPhase] = useState<Phase>('intro');
  const [count, setCount] = useState(3);
  const [typed, setTyped] = useState('');
  const [left, setLeft] = useState(DURATION_MS);
  const [started, setStarted] = useState(false);
  const [out, setOut] = useState<{ score: number; rating: number; accuracy: number; errors: number; ranked: boolean; delta: { text: string; tone: string } } | null>(null);
  const seed = useRef('');
  const target = useRef('');
  const inputs = useRef<RunInput[]>([]);
  const t0 = useRef(0);
  const buf = useRef('');
  const runId = useRef(0);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => () => { runId.current++; }, []);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (phase !== 'playing') return;
    const next = e.target.value, prev = buf.current;
    let item: RunInput | null = null;
    const first = t0.current === 0;
    if (first) beginClock();
    const t = Math.round(performance.now() - t0.current);
    if (next.length === prev.length + 1 && next.startsWith(prev)) item = { t, k: 'key', v: next[next.length - 1] };
    else if (next.length === prev.length - 1 && prev.startsWith(next)) item = { t, k: 'back' };
    if (!item) { e.target.value = prev; return; } // paste or multi-character change is ignored
    inputs.current.push(item);
    buf.current = next;
    setTyped(next);
    if (item.k === 'key') audio.current.tone(item.v === target.current[prev.length] ? 6 : 0, 0.05);
  }

  function beginClock() {
    t0.current = performance.now();
    setStarted(true);
    const id = runId.current;
    const tick = setInterval(() => {
      if (id !== runId.current) { clearInterval(tick); return; }
      const remaining = DURATION_MS - (performance.now() - t0.current);
      if (remaining <= 0) { clearInterval(tick); finish(); } else setLeft(remaining);
    }, 100);
  }

  async function start() {
    audio.current.unlock();
    const id = ++runId.current;
    seed.current = await begin();
    if (id !== runId.current) return;
    target.current = text(seed.current);
    inputs.current = []; buf.current = ''; t0.current = 0;
    setTyped(''); setLeft(DURATION_MS); setStarted(false); setPhase('countdown');
    for (let k = 3; k > 0; k--) { setCount(k); await sleep(700); if (id !== runId.current) return; }
    setPhase('playing');
    setTimeout(() => field.current?.focus(), 50);
  }

  function finish() {
    const res = speedEngine.replay(seed.current, inputs.current);
    void submit(inputs.current);
    const ranked = res.valid && !res.flags.includes('unranked_accuracy');
    const delta = record(res.score, ranked);
    setOut({ score: res.score, rating: res.rating, accuracy: res.summary.accuracy ?? 0, errors: res.summary.errors ?? 0, ranked, delta });
    setPhase('result');
  }

  const pos = typed.length;
  const tgt = target.current;
  const winStart = Math.max(0, pos - 30);
  const view = tgt.slice(winStart, winStart + 150);

  return (
    <Shell name="SPEED" hue="text-speed" muted={muted} onMute={toggleMute}>
      {phase === 'intro' && (
        <Intro title="Type fast and clean" blurb="Type the text as shown for 60 seconds. The clock starts with your first key."
          steps={['Type exactly what you see, including spaces.', 'Backspace fixes mistakes, but uncorrected errors reduce your score.', 'Accuracy below 85 percent is not ranked.']}
          best={best} unit={meta.unit} onStart={start} />
      )}
      {phase === 'countdown' && <Countdown n={count} />}
      {phase === 'playing' && (
        <div className="mx-auto max-w-[760px] pb-10">
          <div className="mb-4 flex items-baseline justify-between"><span className="text-t2">{started ? 'Keep typing' : 'Start typing to begin'}</span><span className="font-mono text-2xl">{Math.ceil(left / 1000)} s</span></div>
          <div className="mb-4 h-1 overflow-hidden rounded-sm bg-ink-700"><div className="h-full bg-speed" style={{ width: `${(left / DURATION_MS) * 100}%` }} /></div>
          <div className="relative rounded border border-line bg-ink-900 p-5" onClick={() => field.current?.focus()}>
            <p className="min-h-[9rem] break-words font-mono text-xl leading-9" aria-hidden="true">
              {[...view].map((c, i) => {
                const idx = winStart + i;
                const cls = idx < pos ? (typed[idx] === c ? 'text-t1' : 'bg-danger/30 text-danger') : idx === pos ? 'bg-speed text-ink-950' : 'text-t3';
                return <span key={idx} className={cls}>{c}</span>;
              })}
            </p>
            <input ref={field} defaultValue="" onChange={onChange} onPaste={(e) => e.preventDefault()} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
              aria-label="Type the text shown" className="absolute inset-0 h-full w-full cursor-text opacity-0" />
          </div>
          <p className="mt-3 text-center text-[13px] text-t3">Tap the text area if typing does not register.</p>
        </div>
      )}
      {phase === 'result' && out && (
        <Result label="Net words per minute" big={String(out.score)} unit="WPM" delta={out.ranked ? out.delta : { text: `Accuracy under ${MIN_RANK_ACCURACY}%. Not ranked, not saved.`, tone: 'text-t2' }}
          facts={[{ value: out.rating, label: 'Speed rating' }, { value: `${out.accuracy}%`, label: 'Accuracy' }, { value: out.errors, label: 'Uncorrected errors' }]} onAgain={start} extra={<ServerPanel s={server} />} />
      )}
    </Shell>
  );
}
