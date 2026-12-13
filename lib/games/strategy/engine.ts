import { rngFromSeed } from '../rng';
import type { EngineResult, GameEngine, RunInput } from '../types';

export const SIZE = 6;
export const PICKS = 7;
export const DURATION_MS = 45000;
const bad = (flag: string): EngineResult => ({ valid: false, score: 0, rating: 0, summary: {}, flags: [flag] });

/** v = points. d = doubler: the NEXT pick is worth double (including negatives). */
export interface Cell { v: number; d: boolean }

export function grid(seed: string): Cell[] {
  const r = rngFromSeed(`${seed}:strategy`);
  const cells: Cell[] = Array.from({ length: SIZE * SIZE }, () => ({ v: 1 + (r() % 9), d: false }));
  const idx = Array.from({ length: SIZE * SIZE }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = r() % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  idx.slice(0, 8).forEach((c) => { cells[c] = { v: -(2 + (r() % 4)), d: false }; });
  idx.slice(8, 12).forEach((c) => { cells[c] = { v: 1 + (r() % 4), d: true }; });
  return cells;
}

export const sameLine = (a: number, b: number) => Math.floor(a / SIZE) === Math.floor(b / SIZE) || a % SIZE === b % SIZE;

export function pointsFor(cells: Cell[], picks: number[]): number {
  let total = 0, mult = 1;
  for (const p of picks) { total += cells[p].v * mult; mult = cells[p].d ? 2 : 1; }
  return total;
}

const cache = new Map<string, number>();
/** Searches every path, skipping those that can no longer beat the best one found. */
export function optimum(cells: Cell[], key?: string): number {
  if (key && cache.has(key)) return cache.get(key)!;
  const n = SIZE * SIZE;
  const used = new Uint8Array(n);
  const lines: number[][] = Array.from({ length: n }, (_, c) => {
    const out: number[] = [];
    for (let o = 0; o < n; o++) if (o !== c && sameLine(c, o)) out.push(o);
    return out;
  });
  let best = -Infinity;
  // top[k] = the most that k more cells could add if none of them were doubled.
  const top = [0];
  cells.map((c) => c.v).sort((a, b) => b - a).slice(0, PICKS).forEach((v) => top.push(top[top.length - 1] + Math.max(0, v)));
  const dfs = (last: number, depth: number, total: number, mult: number) => {
    if (depth === PICKS) { if (total > best) best = total; return; }
    if (total + 2 * top[PICKS - depth] <= best) return;
    const cand = last < 0 ? Array.from({ length: n }, (_, i) => i) : lines[last];
    for (const c of cand) {
      if (used[c]) continue;
      used[c] = 1;
      dfs(c, depth + 1, total + cells[c].v * mult, cells[c].d ? 2 : 1);
      used[c] = 0;
    }
  };
  dfs(-1, 0, 0, 1);
  if (key) cache.set(key, best);
  return best;
}

/** 40% of optimal = 0, 100% = 1000 (provisional). */
export const ratingFor = (pct: number) => Math.max(0, Math.min(1000, Math.round((1000 * (pct - 40)) / 60)));

export const strategyEngine: GameEngine = {
  id: 'strategy',
  version: 2,
  replay(seed: string, inputs: RunInput[]): EngineResult {
    const cells = grid(seed);
    const picks: number[] = [];
    let prevT = 0, quick = 0;
    for (const i of inputs) {
      if (typeof i.t !== 'number' || i.t < prevT || i.t > DURATION_MS + 300) return bad('bad_time');
      if (i.k !== 'pick' || typeof i.v !== 'number' || !Number.isInteger(i.v) || i.v < 0 || i.v >= SIZE * SIZE) return bad('bad_input');
      if (picks.length >= PICKS) return bad('too_many_picks');
      if (picks.includes(i.v)) return bad('repeat_pick');
      if (picks.length > 0 && !sameLine(picks[picks.length - 1], i.v)) return bad('illegal_move');
      if (picks.length > 0 && i.t - prevT < 150) quick++;
      prevT = i.t;
      picks.push(i.v);
    }
    const opt = optimum(cells, seed);
    const points = pointsFor(cells, picks);
    const score = Math.round((1000 * Math.max(0, points)) / opt) / 10;
    const flags = quick >= 3 && score >= 95 ? ['implausible_speed'] : [];
    return { valid: true, score, rating: ratingFor(score), summary: { points, optimal: opt, picks: picks.length }, flags };
  },
};
