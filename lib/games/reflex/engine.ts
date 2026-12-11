import { rngFromSeed } from '../rng';
import type { EngineResult, GameEngine, RunInput } from '../types';

export const TRIALS = 5;
const MIN_RT = 100;
const MAX_RT = 3000;
const SECOND_FALSE_START_MS = 500;
const bad = (flag: string): EngineResult => ({ valid: false, score: 0, rating: 0, summary: {}, flags: [flag] });

/** Waiting time before each stimulus, derived from the seed (1.5 to 4.5 s). */
export function delays(seed: string): number[] {
  const r = rngFromSeed(`${seed}:reflex`);
  return Array.from({ length: TRIALS }, () => 1500 + (r() % 3001));
}

/** 450 ms = 0, 170 ms = 1000 (provisional). */
export const ratingFor = (ms: number) => Math.max(0, Math.min(1000, Math.round((1000 * (450 - ms)) / 280)));

/**
 * Inputs per trial: arm (waiting starts), stimulus (change shown), react.
 * A false start ('false') restarts the trial with a new arm; a second false start scores 500 ms.
 */
export const reflexEngine: GameEngine = {
  id: 'reflex',
  version: 1,
  replay(seed: string, inputs: RunInput[]): EngineResult {
    const d = delays(seed);
    const times: number[] = [];
    let trial = 0, armT: number | null = null, stimT: number | null = null, falses = 0, prev = -1;

    for (const i of inputs) {
      if (trial >= TRIALS) break;
      if (typeof i.t !== 'number' || i.t < prev) return bad('bad_time');
      prev = i.t;
      if (i.k === 'arm') { armT = i.t; stimT = null; }
      else if (i.k === 'stimulus') {
        if (armT === null) return bad('no_arm');
        if (i.t - armT < d[trial] - 50) return bad('early_stimulus');
        stimT = i.t;
      } else if (i.k === 'react') {
        if (stimT === null) return bad('no_stimulus');
        const rt = i.t - stimT;
        if (rt < MIN_RT) return bad('too_fast');
        times.push(Math.min(rt, MAX_RT));
        trial++; armT = null; stimT = null; falses = 0;
      } else if (i.k === 'false') {
        if (stimT !== null) return bad('false_after_stimulus');
        falses++;
        if (falses >= 2) { times.push(SECOND_FALSE_START_MS); trial++; armT = null; falses = 0; }
      } else return bad('bad_input');
    }
    if (times.length < TRIALS) return bad('incomplete');

    const score = Math.round(times.reduce((a, b) => a + b, 0) / TRIALS);
    const mean = times.reduce((a, b) => a + b, 0) / TRIALS;
    const sd = Math.sqrt(times.reduce((a, b) => a + (b - mean) ** 2, 0) / TRIALS);
    const flags: string[] = [];
    if (sd < 5) flags.push('too_regular');
    if (score < 140) flags.push('implausibly_fast');
    return { valid: true, score, rating: ratingFor(score), summary: { best: Math.min(...times), worst: Math.max(...times), spread: Math.round(Math.max(...times) - Math.min(...times)) }, flags };
  },
};
