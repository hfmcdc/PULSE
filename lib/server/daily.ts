import 'server-only';
import { createHmac } from 'crypto';
import { GAMES } from '@/lib/games/registry';
import type { GameId } from '@/lib/games/types';

export const utcDay = (d = new Date()) => d.toISOString().slice(0, 10);

export function dailyGame(day: string): GameId {
  const [y, m, d] = day.split('-').map(Number);
  const n = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  return GAMES[n % GAMES.length].id;
}

export function nextReset(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString();
}

export function seedFor(label: string): string {
  const secret = process.env.RUN_SEED_SECRET;
  if (!secret) throw new Error('RUN_SEED_SECRET is not set');
  return createHmac('sha256', secret).update(label).digest('hex');
}
