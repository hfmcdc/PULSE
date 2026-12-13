import { levelFromXp } from '@/lib/server/progress';

export interface PlayerProgress {
  totalXP?: number; totalRating?: number; runs?: number; dailiesDone?: number;
  ratings?: Record<string, number>; played?: Record<string, number>;
  streak?: { current: number; lastDay: string | null };
}

/** How far a player is towards one badge, for example 5 of 7. */
export function badgeProgress(id: string, u: PlayerProgress): { have: number; need: number; label: string } {
  const [kind, key] = id.split('-');
  const make = (value: number, need: number, unit: string) => {
    const have = Math.min(need, Math.max(0, value));
    return { have, need, label: `${have} of ${need} ${unit}` };
  };
  // A streak only still counts if the player played today or yesterday.
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const streak = u.streak?.lastDay && u.streak.lastDay >= yesterday ? u.streak.current : 0;
  switch (kind) {
    case 'first': return make(u.played?.[key] ?? 0, 1, 'run');
    case 'skilled': return make(u.ratings?.[key] ?? 0, 600, 'rating');
    case 'streak': return make(streak, Number(key), 'days');
    case 'daily': return make(u.dailiesDone ?? 0, Number(key), 'dailies');
    case 'rating': return make(u.totalRating ?? 0, Number(key), 'rating');
    case 'level': return make(levelFromXp(u.totalXP ?? 0).level, Number(key), 'levels');
    default: return make(u.runs ?? 0, Number(key), 'runs');
  }
}
