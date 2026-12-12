import Link from 'next/link';
import { BestBadge } from '@/components/BestBadge';
import { Footer } from '@/components/Footer';
import { InstallApp } from '@/components/InstallApp';
import { GameGlyph, HOVER_CLASS, HUE_CLASS } from '@/components/GameGlyph';
import { TopNav } from '@/components/TopNav';
import { GAMES } from '@/lib/games/registry';

export default function Home() {
  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-[env(safe-area-inset-bottom)] sm:px-5">
      <TopNav />
      <h1 className="mb-3 mt-6 max-w-[12ch] font-display text-[clamp(34px,8.5vw,92px)] font-bold leading-none tracking-tight sm:mt-12 sm:mb-5">
        Five skills. One rating.
      </h1>
      <p className="mb-6 max-w-[50ch] text-[15px] text-t2 sm:mb-7 sm:text-lg">
        Short challenges that measure how fast, sharp and precise you are.
      </p>
      <a href="#games" className="hidden h-11 items-center rounded bg-signal px-5 font-semibold text-ink-950 transition-colors duration-100 hover:bg-[#d4ff66] sm:inline-flex">
        Play now
      </a>
      <InstallApp className="mb-4 sm:mt-4" />

      <ul id="games" className="mt-2 border-t border-line sm:mt-16">
        {GAMES.map((g, i) => (
          <li key={g.id} className="row-in" style={{ animationDelay: `${i * 50}ms` }}>
            <Link href={`/play/${g.id}`} className="group grid grid-cols-[28px_1fr_auto] items-center gap-x-3 border-b border-line px-1 py-3.5 transition-colors duration-200 active:bg-ink-900 sm:grid-cols-[48px_1fr_auto] sm:gap-x-5 sm:px-3 sm:py-5 sm:hover:bg-ink-900">
              <GameGlyph id={g.id} className={`h-6 w-6 sm:h-8 sm:w-8 ${HUE_CLASS[g.id]}`} />
              <div>
                <h2 className={`font-display text-xl font-bold leading-none transition-colors duration-200 sm:text-4xl md:text-5xl ${HOVER_CLASS[g.id]}`}>{g.name}</h2>
                <p className="mt-1 text-xs text-t2 sm:text-sm">{g.measure}</p>
              </div>
              <BestBadge id={g.id} />
            </Link>
          </li>
        ))}
      </ul>
      <p className="max-w-[62ch] py-8 text-xs text-t3 sm:py-12 sm:text-sm">
        Scores are saved on this device. Create an account to keep them and appear on leaderboards.
      </p>
      <Footer />
    </main>
  );
}
