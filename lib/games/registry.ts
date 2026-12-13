import type { GameId } from './types';
import { ratingFor as reflexRating } from './reflex/engine';
import { ratingFor as memoryRating } from './memory/engine';
import { ratingFor as logicRating } from './logic/engine';
import { ratingFor as speedRating } from './speed/engine';
import { ratingFor as strategyRating } from './strategy/engine';

export interface GameMeta {
  id: GameId;
  name: string;
  measure: string;
  unit: string;
  lowerIsBetter: boolean;
  ratingFor: (score: number) => number;
}

// Order and weight are identical for all five games on purpose.
export const GAMES: GameMeta[] = [
  { id: 'reflex', name: 'REFLEX', measure: 'Reaction time, in milliseconds', unit: 'ms', lowerIsBetter: true, ratingFor: reflexRating },
  { id: 'memory', name: 'MEMORY', measure: 'Longest sequence recalled', unit: 'steps', lowerIsBetter: false, ratingFor: memoryRating },
  { id: 'logic', name: 'LOGIC', measure: 'Points from patterns solved in 90 seconds', unit: 'points', lowerIsBetter: false, ratingFor: logicRating },
  { id: 'speed', name: 'SPEED', measure: 'Net words per minute', unit: 'WPM', lowerIsBetter: false, ratingFor: speedRating },
  { id: 'strategy', name: 'STRATEGY', measure: 'Percent of the best possible score', unit: '%', lowerIsBetter: false, ratingFor: strategyRating },
];

export const getGame = (id: string) => GAMES.find((g) => g.id === id);
export const bestKey = (id: GameId) => {
  // Strategy got harder, so the best saved on this device from the easier game is cleared once.
  if (id === 'strategy' && typeof window !== 'undefined') {
    try {
      if (!localStorage.getItem('pulse.strategy.v2')) {
        localStorage.removeItem('pulse.strategy.best');
        localStorage.setItem('pulse.strategy.v2', '1');
      }
    } catch { /* storage is blocked */ }
  }
  return `pulse.${id}.best`;
};

/** Where a leaderboard is stored. Strategy started a new one when it got harder. */
export const boardPath = (board: string) => `leaderboards/${board === 'strategy' ? 'strategy-v2' : board}/entries`;
