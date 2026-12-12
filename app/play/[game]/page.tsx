import { notFound } from 'next/navigation';
import LogicGame from '@/components/games/LogicGame';
import MemoryGame from '@/components/games/MemoryGame';
import ReflexGame from '@/components/games/ReflexGame';
import SpeedGame from '@/components/games/SpeedGame';
import StrategyGame from '@/components/games/StrategyGame';
import { getGame } from '@/lib/games/registry';
import type { Mode } from '@/lib/games/types';

export default function PlayPage({ params, searchParams }: { params: { game: string }; searchParams: { mode?: string } }) {
  const game = getGame(params.game);
  if (!game) notFound();
  const mode: Mode = searchParams.mode === 'daily' ? 'daily' : searchParams.mode === 'practice' ? 'practice' : 'ranked';
  switch (game.id) {
    case 'reflex': return <ReflexGame mode={mode} />;
    case 'memory': return <MemoryGame mode={mode} />;
    case 'logic': return <LogicGame mode={mode} />;
    case 'speed': return <SpeedGame mode={mode} />;
    case 'strategy': return <StrategyGame mode={mode} />;
  }
}
