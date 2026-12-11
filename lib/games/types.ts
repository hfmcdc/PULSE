export type GameId = 'reflex' | 'memory' | 'logic' | 'speed' | 'strategy';
export type Mode = 'practice' | 'ranked' | 'daily';

/** One recorded player input. t = milliseconds since the run started. */
export interface RunInput { t: number; k: string; v?: number | string }

export interface EngineResult {
  score: number;
  rating: number; // 0..1000
  summary: Record<string, number>;
  valid: boolean;
  flags: string[];
}

export interface GameEngine {
  id: GameId;
  version: number;
  replay(seed: string, inputs: RunInput[]): EngineResult;
}
