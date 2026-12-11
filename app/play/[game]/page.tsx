import { notFound } from 'next/navigation';
import LogicGame from '@/components/games/LogicGame';
import MemoryGame from '@/components/games/MemoryGame';
import ReflexGame from '@/components/games/ReflexGame';
import SpeedGame from '@/components/games/SpeedGame';
import StrategyGame from '@/components/games/StrategyGame';
import { GAMES, getGame } from '@/lib/games/registry';

export function generateStaticParams() {
  return GAMES.map((g) => ({ game: g.id }));
}

export default function PlayPage({ params }: { params: { game: string } }) {
  const game = getGame(params.game);
  if (!game) notFound();
  switch (game.id) {
    case 'reflex': return <ReflexGame />;
    case 'memory': return <MemoryGame />;
    case 'logic': return <LogicGame />;
    case 'speed': return <SpeedGame />;
    case 'strategy': return <StrategyGame />;
  }
}
