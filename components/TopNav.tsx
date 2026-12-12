import Link from 'next/link';
import { AccountMenu } from './AccountMenu';
import { Logo } from './Logo';

export function TopNav() {
  const link = 'rounded px-3 py-2 text-sm font-semibold text-t2 transition-colors duration-100 hover:bg-ink-800 hover:text-t1';
  return (
    <nav className="flex items-center justify-between py-3 pt-[calc(0.75rem+env(safe-area-inset-top))] md:py-5 md:pt-[calc(1.25rem+env(safe-area-inset-top))]" aria-label="Top">
      <Link href="/" aria-label="PULSE home"><Logo /></Link>
      <div className="flex items-center gap-0.5">
        <div className="hidden items-center gap-0.5 md:flex">
          <Link href="/" className={link}>Play</Link>
          <Link href="/daily" className={link}>Daily</Link>
          <Link href="/leaderboards" className={link}>Ranks</Link>
          <Link href="/profile" className={link}>Profile</Link>
          <Link href="/settings" className={link}>Settings</Link>
          <Link href="/fair-play" className={link}>Fair play</Link>
        </div>
        <AccountMenu />
      </div>
    </nav>
  );
}
