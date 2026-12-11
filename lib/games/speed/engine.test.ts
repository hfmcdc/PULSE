import { describe, expect, it } from 'vitest';
import { ratingFor, speedEngine, text } from './engine';

const typeText = (seed: string, chars: number, gap = 150) =>
  [...text(seed).slice(0, chars)].map((c, n) => ({ t: n * gap, k: 'key', v: c }));

describe('speed engine', () => {
  it('text is deterministic', () => {
    expect(text('a')).toBe(text('a'));
    expect(text('a')).not.toBe(text('b'));
  });
  it('computes net WPM from correct characters', () => {
    const r = speedEngine.replay('s', typeText('s', 300));
    expect(r.valid).toBe(true);
    expect(r.score).toBe(60);
    expect(r.summary.accuracy).toBe(100);
  });
  it('subtracts uncorrected errors', () => {
    const inputs = typeText('s', 300);
    inputs[10] = { ...inputs[10], v: '#' };
    expect(speedEngine.replay('s', inputs).score).toBe(59);
  });
  it('rejects bursts and late input', () => {
    const burst = [0, 0, 0, 0].map((t, n) => ({ t, k: 'key', v: text('s')[n] }));
    expect(speedEngine.replay('s', burst).valid).toBe(false);
    expect(speedEngine.replay('s', [{ t: 70000, k: 'key', v: 'a' }]).valid).toBe(false);
  });
  it('rating bounds', () => {
    expect(ratingFor(15)).toBe(0);
    expect(ratingFor(150)).toBe(1000);
  });
});
