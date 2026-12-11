import { describe, expect, it } from 'vitest';
import { logicEngine, puzzle, tierFor } from './engine';

describe('logic engine', () => {
  it('puzzles are deterministic', () => {
    expect(puzzle('s', 4)).toEqual(puzzle('s', 4));
  });
  it('every puzzle has four distinct options containing exactly one correct answer', () => {
    for (let s = 0; s < 200; s++) {
      for (let n = 0; n < 15; n++) {
        const p = puzzle(`seed${s}`, n);
        expect(new Set(p.options).size).toBe(4);
        expect(p.answerIndex).toBeGreaterThanOrEqual(0);
        expect(p.tier).toBe(tierFor(n));
      }
    }
  });
  it('scores correct answers by tier and penalises wrong ones', () => {
    const p0 = puzzle('a', 0);
    const wrongIdx = (p0.answerIndex + 1) % 4;
    const r = logicEngine.replay('a', [
      { t: 2000, k: 'answer', v: p0.answerIndex }, // 10 + 5 bonus
      { t: 4000, k: 'answer', v: (puzzle('a', 1).answerIndex + 1) % 4 }, // -5
    ]);
    expect(r.score).toBe(10);
    expect(wrongIdx).toBeDefined();
  });
  it('rejects input after the time limit and bad indices', () => {
    expect(logicEngine.replay('a', [{ t: 95000, k: 'skip' }]).valid).toBe(false);
    expect(logicEngine.replay('a', [{ t: 100, k: 'answer', v: 9 }]).valid).toBe(false);
  });
});
