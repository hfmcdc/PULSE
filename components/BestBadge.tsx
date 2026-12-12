'use client';
import { useEffect, useState } from 'react';
import { bestKey, getGame } from '@/lib/games/registry';
import type { GameId } from '@/lib/games/types';
import { readNum } from '@/lib/storage';

export function BestBadge({ id }: { id: GameId }) {
  const [best, setBest] = useState<number | null>(null);
  useEffect(() => setBest(readNum(bestKey(id))), [id]);
  const g = getGame(id)!;
  if (best === null) return <span className="text-xs text-t2 sm:text-sm">Play</span>;
  return (
    <span className="text-right">
      <span className="block font-mono text-xs text-t1 sm:text-sm">{Number.isInteger(best) ? best : best.toFixed(1)} {g.unit}</span>
      <span className="block text-xs text-t2 sm:text-sm">Play</span>
    </span>
  );
}
