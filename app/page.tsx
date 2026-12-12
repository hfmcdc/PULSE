import Link from 'next/link';
import { BestBadge } from '@/components/BestBadge';
import { GameGlyph, HOVER_CLASS, HUE_CLASS } from '@/components/GameGlyph';
import { Footer } from '@/components/Footer';
import { TopNav } from '@/components/TopNav';
import { GAMES } from '@/lib/games/registry';

export default function Home() {
  return (
    <main className="mx-auto max-w-[1100px] px-5 pb-[env(safe-area-inset-bottom)]">
      <TopNav />
      <h1 className="mb-5 mt-12 max-w-[12ch] font-display text-[clamp(44px,9vw,92px)] font-bold leading-none tracking-tight">
        Five skills. One rating.
      </h1>
      <p className="mb-7 max-w-[50ch] text-lg text-t2">
        Short challenges that measure how fast, sharp and precise you are. Beat your own record, then see how you rank.
      </p>
      <a href="#games" className="inline-flex h-11 items-center rounded bg-signal px-5 font-semibold text-ink-950 transition-colors duration-100 hover:bg-[#d4ff66]">
        Play now
      </a>

      <ul id="games" className="mt-16 border-t border-line">
        {GAMES.map((g) => (
          <li key={g.id}>
            <Link href={`/play/${g.id}`} className="group grid grid-cols-[48px_1fr_auto] items-center gap-x-5 border-b border-line px-3 py-5 transition-colors duration-200 hover:bg-ink-900">
              <GameGlyph id={g.id} className={`h-8 w-8 ${HUE_CLASS[g.id]}`} />
              <div>
                <h2 className={`font-display text-[clamp(30px,6vw,52px)] font-bold leading-none transition-colors duration-200 ${HOVER_CLASS[g.id]}`}>{g.name}</h2>
                <p className="mt-1 text-sm text-t2">{g.measure}</p>
              </div>
              <BestBadge id={g.id} />
            </Link>
          </li>
        ))}
      </ul>
      <p className="max-w-[62ch] py-12 text-sm text-t3">
        Local build. Scores are saved on this device only. Accounts, ranks, XP, streaks and leaderboards arrive when the server is connected.
      </p>
      <Footer />
    </main>
  );
}
