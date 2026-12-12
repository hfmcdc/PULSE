import Link from 'next/link';

export function Footer() {
  const a = 'text-t2 underline-offset-4 hover:text-t1 hover:underline';
  return (
    <footer className="flex flex-wrap gap-x-6 gap-y-2 border-t border-line py-8 text-sm">
      <Link href="/fair-play" className={a}>Fair play</Link>
      <Link href="/legal/privacy" className={a}>Privacy</Link>
      <Link href="/legal/terms" className={a}>Terms</Link>
      <Link href="/settings" className={a}>Settings</Link>
    </footer>
  );
}
