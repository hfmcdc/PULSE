import 'server-only';
import { logicEngine } from '@/lib/games/logic/engine';
import { memoryEngine } from '@/lib/games/memory/engine';
import { reflexEngine } from '@/lib/games/reflex/engine';
import { speedEngine } from '@/lib/games/speed/engine';
import { strategyEngine } from '@/lib/games/strategy/engine';
import type { GameEngine, GameId } from '@/lib/games/types';

export const ENGINES: Record<GameId, GameEngine> = {
  reflex: reflexEngine, memory: memoryEngine, logic: logicEngine, speed: speedEngine, strategy: strategyEngine,
};
