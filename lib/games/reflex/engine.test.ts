import { describe, expect, it } from 'vitest';
import { delays, ratingFor, reflexEngine } from './engine';

function perfectRun(seed: string, rt = 250) {
  const d = delays(seed);
  let t = 1000;
  const inputs: { t: number; k: string; v?: number }[] = [];
  d.forEach((delay, n) => {
    inputs.push({ t, k: 'arm', v: n });
    t += delay;
    inputs.push({ t, k: 'stimulus', v: n });
    t += rt;
    inputs.push({ t, k: 'react', v: n });
    t += 500;
  });
  return inputs;
}

describe('reflex engine', () => {
  it('delays are deterministic and within range', () => {
    expect(delays('a')).toEqual(delays('a'));
    delays('a').forEach((x) => { expect(x).toBeGreaterThanOrEqual(1500); expect(x).toBeLessThanOrEqual(4500); });
  });
  it('scores the mean reaction time', () => {
    const r = reflexEngine.replay('x', perfectRun('x', 250));
    expect(r.valid).toBe(true);
    expect(r.score).toBe(250);
  });
  it('rejects reactions under 100 ms', () => {
    expect(reflexEngine.replay('x', perfectRun('x', 60)).valid).toBe(false);
  });
  it('rejects a stimulus that came earlier than the seeded delay', () => {
    const inputs = perfectRun('x');
    inputs[1] = { ...inputs[1], t: inputs[0].t + 100 };
    expect(reflexEngine.replay('x', inputs).valid).toBe(false);
  });
  it('rejects incomplete runs', () => {
    expect(reflexEngine.replay('x', perfectRun('x').slice(0, 6)).valid).toBe(false);
  });
  it('rating bounds', () => {
    expect(ratingFor(450)).toBe(0);
    expect(ratingFor(170)).toBe(1000);
    expect(ratingFor(100)).toBe(1000);
  });
});
