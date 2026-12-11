import { rngFromSeed } from '../rng';
import type { EngineResult, GameEngine, RunInput } from '../types';

export const DURATION_MS = 90000;
const BASE = [10, 15, 20, 30, 40];
const SPEED_BONUS = 5;
const SPEED_BONUS_MS = 5000;
const WRONG = -5;
const bad = (flag: string): EngineResult => ({ valid: false, score: 0, rating: 0, summary: {}, flags: [flag] });

export interface Puzzle { terms: number[]; options: number[]; answerIndex: number; tier: number }

export const tierFor = (n: number) => Math.min(5, 1 + Math.floor(n / 3));
export const ratingFor = (points: number) => Math.max(0, Math.min(1000, Math.round((1000 * points) / 600)));

/**
 * Every tier follows one explicit rule, so the answer is unique by construction:
 * 1 arithmetic, 2 geometric, 3 growing differences, 4 sum of previous two, 5 alternating +a and -b.
 */
export function puzzle(seed: string, n: number): Puzzle {
  const r = rngFromSeed(`${seed}:logic:${n}`);
  const tier = tierFor(n);
  const terms: number[] = [];
  if (tier === 1) {
    const a = 1 + (r() % 20), d = 2 + (r() % 8);
    for (let i = 0; i < 6; i++) terms.push(a + d * i);
  } else if (tier === 2) {
    const a = 1 + (r() % 4), k = 2 + (r() % 2);
    for (let i = 0; i < 5; i++) terms.push(a * k ** i);
  } else if (tier === 3) {
    let v = 1 + (r() % 10), step = 1 + (r() % 4);
    terms.push(v);
    for (let i = 0; i < 5; i++) { v += step; step++; terms.push(v); }
  } else if (tier === 4) {
    terms.push(1 + (r() % 5), 1 + (r() % 5));
    while (terms.length < 7) terms.push(terms[terms.length - 1] + terms[terms.length - 2]);
  } else {
    const a = 3 + (r() % 8), b = 1 + (r() % (a - 1));
    let v = 10 + (r() % 20);
    terms.push(v);
    for (let i = 0; i < 6; i++) { v += i % 2 === 0 ? a : -b; terms.push(v); }
  }
  const answer = terms[terms.length - 1];
  const shown = terms.slice(0, -1);
  const opts = new Set<number>([answer]);
  let guard = 0;
  while (opts.size < 4) {
    const off = 1 + (r() % 9);
    const c = answer + (r() % 2 === 0 ? off : -off) + (guard++ > 20 ? guard : 0);
    if (c >= 0 && c !== answer) opts.add(c);
  }
  const options = [...opts];
  for (let i = options.length - 1; i > 0; i--) {
    const j = r() % (i + 1);
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { terms: shown, options, answerIndex: options.indexOf(answer), tier };
}

export const logicEngine: GameEngine = {
  id: 'logic',
  version: 1,
  replay(seed: string, inputs: RunInput[]): EngineResult {
    let n = 0, points = 0, solved = 0, wrong = 0, prevT = 0, topTier = 1, fast = 0;
    for (const i of inputs) {
      if (typeof i.t !== 'number' || i.t < prevT || i.t > DURATION_MS + 300) return bad('bad_time');
      if (i.k === 'skip') { prevT = i.t; n++; continue; }
      if (i.k !== 'answer' || typeof i.v !== 'number' || !Number.isInteger(i.v) || i.v < 0 || i.v > 3) return bad('bad_input');
      const p = puzzle(seed, n);
      const took = i.t - prevT;
      if (p.tier >= 3 && took < 600) fast++;
      if (i.v === p.answerIndex) {
        points += BASE[p.tier - 1] + (took <= SPEED_BONUS_MS ? SPEED_BONUS : 0);
        solved++; topTier = Math.max(topTier, p.tier);
      } else { points += WRONG; wrong++; }
      prevT = i.t; n++;
    }
    const score = Math.max(0, points);
    const flags = fast >= 3 ? ['implausible_speed'] : [];
    const attempts = solved + wrong;
    return { valid: true, score, rating: ratingFor(score), summary: { solved, wrong, tier: topTier, accuracy: attempts ? Math.round((100 * solved) / attempts) : 0 }, flags };
  },
};
