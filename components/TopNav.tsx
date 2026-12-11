import Link from 'next/link';
import { Logo } from './Logo';

export function TopNav() {
  const link = 'rounded px-3 py-2 text-sm font-semibold text-t2 transition-colors duration-100 hover:bg-ink-800 hover:text-t1';
  return (
    <nav className="flex items-center justify-between py-5 pt-[calc(1.25rem+env(safe-area-inset-top))]" aria-label="Main">
      <Link href="/" aria-label="PULSE home"><Logo /></Link>
      <div className="flex items-center gap-1">
        <Link href="/" className={link}>Play</Link>
        <Link href="/profile" className={link}>Profile</Link>
        <Link href="/fair-play" className={link}>Fair play</Link>
      </div>
    </nav>
  );
}
