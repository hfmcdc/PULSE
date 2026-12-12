'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

const TABS = [
  { href: '/', label: 'Play', match: (p: string) => p === '/', icon: icon(<><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></>) },
  { href: '/daily', label: 'Daily', match: (p: string) => p.startsWith('/daily'), icon: icon(<><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></>) },
  { href: '/leaderboards', label: 'Ranks', match: (p: string) => p.startsWith('/leaderboards'), icon: icon(<><path d="M5 20V12M12 20V5M19 20v-5" /></>) },
  { href: '/profile', label: 'Profile', match: (p: string) => p.startsWith('/profile') || p.startsWith('/settings'), icon: icon(<><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" /></>) },
];

/** Bottom tab bar for phones. Hidden on desktop and during gameplay (focus mode). */
export function MobileTabs() {
  const path = usePathname() ?? '/';
  if (path.startsWith('/play')) return null;
  return (
    <>
      <div className="h-[calc(4rem+env(safe-area-inset-bottom))] md:hidden" aria-hidden="true" />
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink-950/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        <ul className="grid grid-cols-4">
          {TABS.map((t) => {
            const on = t.match(path);
            return (
              <li key={t.href}>
                <Link href={t.href} aria-current={on ? 'page' : undefined}
                  className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors duration-150 active:bg-ink-900 ${on ? 'text-t1' : 'text-t3'}`}>
                  {on && <span className="absolute top-0 h-0.5 w-8 rounded-b bg-signal" />}
                  {t.icon}
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
