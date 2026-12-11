import { describe, expect, it } from 'vitest';
import { grid, optimum, pointsFor, sameLine, strategyEngine } from './engine';

describe('strategy engine', () => {
  it('grid is deterministic with 3 negatives and 2 doublers', () => {
    const g = grid('s');
    expect(g).toEqual(grid('s'));
    expect(g.filter((c) => c.v < 0).length).toBe(3);
    expect(g.filter((c) => c.d).length).toBe(2);
  });
  it('doubler doubles only the next pick', () => {
    const cells = [{ v: 2, d: true }, { v: 3, d: false }, { v: 4, d: false }];
    expect(pointsFor(cells, [0, 1, 2])).toBe(2 + 6 + 4);
  });
  it('optimum is at least any legal path', () => {
    const g = grid('opt');
    const path = [0, 1, 2, 3, 4, 9, 14];
    expect(optimum(g)).toBeGreaterThanOrEqual(pointsFor(g, path));
  });
  it('rejects illegal moves and repeats', () => {
    const g = grid('m');
    const a = 0;
    const off = [6, 7, 8, 11, 12, 13, 16, 17, 18, 21, 22, 23].find((c) => !sameLine(a, c))!;
    expect(strategyEngine.replay('m', [{ t: 100, k: 'pick', v: a }, { t: 900, k: 'pick', v: off }]).valid).toBe(false);
    expect(strategyEngine.replay('m', [{ t: 100, k: 'pick', v: a }, { t: 900, k: 'pick', v: a }]).valid).toBe(false);
    expect(g.length).toBe(25);
  });
  it('scores 100 percent for an optimal path', () => {
    // brute-force the best path using the engine functions
    const seed = 'best';
    const g = grid(seed);
    const opt = optimum(g);
    let found: number[] | null = null;
    const walk = (path: number[], total: number, mult: number) => {
      if (found) return;
      if (path.length === 7) { if (total === opt) found = [...path]; return; }
      for (let c = 0; c < 25; c++) {
        if (path.includes(c)) continue;
        if (path.length && !sameLine(path[path.length - 1], c)) continue;
        path.push(c); walk(path, total + g[c].v * mult, g[c].d ? 2 : 1); path.pop();
      }
    };
    walk([], 0, 1);
    const inputs = found!.map((v, n) => ({ t: 500 + n * 800, k: 'pick', v }));
    expect(strategyEngine.replay(seed, inputs).score).toBe(100);
  });
});
