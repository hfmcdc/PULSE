import { describe, expect, it } from 'vitest';
import { levelFromXp, nextStreak, xpFor } from './progress';

describe('progress', () => {
  it('levels follow 100 + 50n', () => {
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(149).level).toBe(1);
    expect(levelFromXp(150).level).toBe(2);
    expect(levelFromXp(150 + 200).level).toBe(3);
    expect(levelFromXp(150).toNext).toBe(200);
  });
  it('xp adds performance, pb, daily and capped streak bonus', () => {
    const x = xpFor({ eligible: true, rating: 1000, isPb: true, firstDaily: true, streak: 50 });
    expect(x.performance).toBe(30);
    expect(x.pb).toBe(25);
    expect(x.daily).toBe(100);
    expect(x.streakBonus).toBe(Math.round(75 * 0.2));
    expect(xpFor({ eligible: false, rating: 900, isPb: true, firstDaily: false, streak: 3 }).total).toBe(0);
  });
  it('streak continues, holds and resets', () => {
    const s0 = { current: 3, longest: 5, lastDay: '2026-12-10' };
    expect(nextStreak(s0, '2026-12-11').current).toBe(4);
    expect(nextStreak(s0, '2026-12-10')).toEqual(s0);
    expect(nextStreak(s0, '2026-12-13').current).toBe(1);
    expect(nextStreak({ current: 1, longest: 1, lastDay: '2026-12-31' }, '2027-01-01').current).toBe(2);
  });
});
