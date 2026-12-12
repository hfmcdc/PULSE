/** Pure progression rules. Shared by the server and unit tests. */

/** Cost from level n to n+1 is 100 + 50n XP. */
export function levelFromXp(totalXp: number) {
  let level = 1, rem = Math.max(0, Math.floor(totalXp));
  while (rem >= 100 + 50 * level) { rem -= 100 + 50 * level; level++; }
  return { level, into: rem, toNext: 100 + 50 * level - rem };
}

export interface XpInput { eligible: boolean; rating: number; isPb: boolean; firstDaily: boolean; streak: number }
export interface XpBreakdown { base: number; performance: number; pb: number; daily: number; streakBonus: number; total: number }

export function xpFor(i: XpInput): XpBreakdown {
  if (!i.eligible) return { base: 0, performance: 0, pb: 0, daily: 0, streakBonus: 0, total: 0 };
  const base = 20;
  const performance = Math.round((30 * Math.max(0, Math.min(1000, i.rating))) / 1000);
  const pb = i.isPb ? 25 : 0;
  const daily = i.firstDaily ? 100 : 0;
  const streakBonus = Math.round((base + performance + pb) * Math.min(0.2, 0.02 * i.streak));
  return { base, performance, pb, daily, streakBonus, total: base + performance + pb + daily + streakBonus };
}

export interface Streak { current: number; longest: number; lastDay: string | null }

export function nextStreak(prev: Streak, today: string): Streak {
  if (prev.lastDay === today) return prev;
  const y = new Date(`${today}T00:00:00Z`);
  y.setUTCDate(y.getUTCDate() - 1);
  const current = prev.lastDay === y.toISOString().slice(0, 10) ? prev.current + 1 : 1;
  return { current, longest: Math.max(prev.longest, current), lastDay: today };
}
