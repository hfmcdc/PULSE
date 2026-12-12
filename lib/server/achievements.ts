import { GAMES } from '@/lib/games/registry';
import type { GameId } from '@/lib/games/types';

export interface Ctx {
  runs: number; level: number; streak: number; dailiesDone: number;
  totalRating: number; ratings: Record<GameId, number>; played: Record<GameId, number>;
}
export interface Achievement { id: string; name: string; requirement: string; test: (c: Ctx) => boolean }

const perGame = GAMES.flatMap<Achievement>((g) => [
  { id: `first-${g.id}`, name: `First ${g.name.toLowerCase()}`, requirement: `Finish a ranked ${g.name} run`, test: (c) => c.played[g.id] >= 1 },
  { id: `skilled-${g.id}`, name: `${g.name} skilled`, requirement: `Reach a ${g.name} rating of 600`, test: (c) => c.ratings[g.id] >= 600 },
]);

export const ACHIEVEMENTS: Achievement[] = [
  ...perGame,
  ...[3, 7, 30, 100].map<Achievement>((n) => ({ id: `streak-${n}`, name: `${n} day streak`, requirement: `Play on ${n} days in a row`, test: (c) => c.streak >= n })),
  ...[1, 10, 30].map<Achievement>((n) => ({ id: `daily-${n}`, name: n === 1 ? 'First daily' : `${n} dailies`, requirement: `Complete ${n} daily challenge${n > 1 ? 's' : ''}`, test: (c) => c.dailiesDone >= n })),
  ...[1500, 3000, 4500].map<Achievement>((n) => ({ id: `rating-${n}`, name: `Rating ${n}`, requirement: `Reach a PULSE rating of ${n}`, test: (c) => c.totalRating >= n })),
  ...[5, 10, 25].map<Achievement>((n) => ({ id: `level-${n}`, name: `Level ${n}`, requirement: `Reach level ${n}`, test: (c) => c.level >= n })),
  { id: 'runs-100', name: 'Century', requirement: 'Finish 100 ranked runs', test: (c) => c.runs >= 100 },
];

export const achievementName = (id: string) => ACHIEVEMENTS.find((a) => a.id === id)?.name ?? id;
