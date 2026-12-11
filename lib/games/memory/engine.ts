import { rngFromSeed } from '../rng';
import type { EngineResult, GameEngine, RunInput } from '../types';

export const START_LEN = 3;
export const MAX_LEN = 32;
const MIN_TAP_GAP_MS = 80;

const invalid = (flag: string): EngineResult => ({ valid: false, score: 0, rating: 0, summary: {}, flags: [flag] });

export function sequence(seed: string): number[] {
  const next = rngFromSeed(seed);
  return Array.from({ length: MAX_LEN + 8 }, () => next() % 9);
}

/** Linear rating: 3 steps = 0, 25 steps = 1000 (provisional, calibrate in beta). */
export function ratingFor(score: number): number {
  return Math.max(0, Math.min(1000, Math.round((1000 * (score - 3)) / 22)));
}

export const memoryEngine: GameEngine & { sequence: typeof sequence } = {
  id: 'memory',
  version: 1,
  sequence,
  replay(seed: string, inputs: RunInput[]): EngineResult {
    const seq = sequence(seed);
    let len = START_LEN;
    let pos = 0;
    let score = 0;
    let last: number | null = null;
    const gaps: number[] = [];

    for (const i of inputs) {
      if (i.k !== 'tap' || typeof i.v !== 'number' || !Number.isInteger(i.v) || i.v < 0 || i.v > 8) return invalid('bad_input');
      if (last !== null) {
        const gap = i.t - last;
        if (gap < MIN_TAP_GAP_MS) return invalid('too_fast');
        gaps.push(gap);
      }
      last = i.t;
      if (i.v !== seq[pos]) break; // first mistake ends the run
      pos++;
      if (pos === len) {
        score = len;
        len++;
        pos = 0;
        if (len > MAX_LEN) break;
      }
    }
    const avgGapMs = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : 0;
    return { valid: true, score, rating: ratingFor(score), summary: { avgGapMs }, flags: [] };
  },
};
