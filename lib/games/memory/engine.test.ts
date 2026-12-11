import { describe, expect, it } from 'vitest';
import { memoryEngine, ratingFor } from './engine';

const taps = (values: number[], start = 500, gap = 400) =>
  values.map((v, n) => ({ t: start + n * gap, k: 'tap', v }));

describe('memory engine', () => {
  it('is deterministic for a seed', () => {
    expect(memoryEngine.sequence('abc')).toEqual(memoryEngine.sequence('abc'));
    expect(memoryEngine.sequence('abc')).not.toEqual(memoryEngine.sequence('abd'));
  });

  it('scores a completed first round', () => {
    const seq = memoryEngine.sequence('s1');
    const r = memoryEngine.replay('s1', taps(seq.slice(0, 3)));
    expect(r.valid).toBe(true);
    expect(r.score).toBe(3);
  });

  it('keeps the last completed round when a mistake happens', () => {
    const seq = memoryEngine.sequence('s2');
    const wrong = (seq[0] + 1) % 9;
    const inputs = taps([...seq.slice(0, 3), wrong]);
    expect(memoryEngine.replay('s2', inputs).score).toBe(3);
  });

  it('scores zero when the first tap is wrong', () => {
    const seq = memoryEngine.sequence('s3');
    expect(memoryEngine.replay('s3', taps([(seq[0] + 1) % 9])).score).toBe(0);
  });

  it('rejects impossible tap speed', () => {
    const seq = memoryEngine.sequence('s4');
    const r = memoryEngine.replay('s4', taps(seq.slice(0, 3), 500, 10));
    expect(r.valid).toBe(false);
    expect(r.flags).toContain('too_fast');
  });

  it('rejects malformed input', () => {
    expect(memoryEngine.replay('s5', [{ t: 1, k: 'tap', v: 12 }]).valid).toBe(false);
  });

  it('clamps rating to 0..1000', () => {
    expect(ratingFor(0)).toBe(0);
    expect(ratingFor(3)).toBe(0);
    expect(ratingFor(25)).toBe(1000);
    expect(ratingFor(40)).toBe(1000);
  });
});
