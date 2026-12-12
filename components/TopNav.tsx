import Link from 'next/link';
import { AccountMenu } from './AccountMenu';
import { Logo } from './Logo';

export function TopNav() {
  const link = 'rounded px-3 py-2 text-sm font-semibold text-t2 transition-colors duration-100 hover:bg-ink-800 hover:text-t1';
  return (
    <nav className="flex flex-wrap items-center justify-between gap-y-2 py-5 pt-[calc(1.25rem+env(safe-area-inset-top))]" aria-label="Main">
      <Link href="/" aria-label="PULSE home"><Logo /></Link>
      <div className="flex flex-wrap items-center gap-0.5">
        <Link href="/" className={link}>Play</Link>
        <Link href="/daily" className={link}>Daily</Link>
        <Link href="/leaderboards" className={link}>Ranks</Link>
        <Link href="/profile" className={link}>Profile</Link>
        <Link href="/settings" className={link}>Settings</Link>
        <Link href="/fair-play" className={link}>Fair play</Link>
        <AccountMenu />
      </div>
    </nav>
  );
}
