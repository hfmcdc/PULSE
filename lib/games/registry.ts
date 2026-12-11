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
export const bestKey = (id: GameId) => `pulse.${id}.best`;
