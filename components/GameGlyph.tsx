import type { GameId } from '@/lib/games/types';

const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function GameGlyph({ id, className = 'h-8 w-8' }: { id: GameId; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...common}>
      {id === 'reflex' && (<><path d="M20 12a8 8 0 1 1-8-8" /><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" /></>)}
      {id === 'memory' && (<>
        {[6, 12, 18].flatMap((y) => [6, 12, 18].map((x) => (
          x === 12 && y === 12
            ? <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" fill="currentColor" stroke="none" />
            : <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" />
        )))}
      </>)}
      {id === 'logic' && (<><rect x="4" y="14" width="4" height="6" /><rect x="10" y="10" width="4" height="10" /><rect x="16" y="5" width="4" height="15" /></>)}
      {id === 'speed' && (<><rect x="9" y="4" width="6" height="14" fill="currentColor" stroke="none" /><path d="M4 21h5" /></>)}
      {id === 'strategy' && (<><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /><path d="M7.5 7.5l9 9" /></>)}
    </svg>
  );
}

export const HUE_CLASS: Record<GameId, string> = {
  reflex: 'text-reflex', memory: 'text-memory', logic: 'text-logic', speed: 'text-speed', strategy: 'text-strategy',
};

// Full literal class names so Tailwind can detect them at build time.
export const HOVER_CLASS: Record<GameId, string> = {
  reflex: 'group-hover:text-reflex', memory: 'group-hover:text-memory', logic: 'group-hover:text-logic',
  speed: 'group-hover:text-speed', strategy: 'group-hover:text-strategy',
};
