'use client';
import { useEffect, useState } from 'react';

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

// The browser offers "install" only once per visit, so it is caught here as early as possible.
let saved: InstallEvent | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); saved = e as InstallEvent; });
}

/** Sits in the root layout and switches on the app features. */
export function PwaSetup() {
  useEffect(() => { navigator.serviceWorker?.register('/sw.js').catch(() => {}); }, []);
  return null;
}

export function InstallApp({ className = '' }: { className?: string }) {
  const [show, setShow] = useState(false);
  const [help, setHelp] = useState('');

  // Hidden when PULSE is already open as an app.
  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
    setShow(!standalone);
  }, []);

  async function install() {
    if (saved) {
      const e = saved;
      saved = null;
      await e.prompt();
      if ((await e.userChoice).outcome === 'accepted') setShow(false);
      return;
    }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setHelp(ios
      ? 'On iPhone or iPad: tap the Share button, then "Add to Home Screen".'
      : 'Open your browser menu and tap "Install app" or "Add to Home screen". If you opened this link inside WhatsApp or Instagram, open it in Chrome first.');
  }

  if (!show) return null;
  return (
    <div className={className}>
      <button type="button" onClick={install} className="inline-flex h-11 items-center rounded border border-signal px-5 font-semibold text-signal">Download app</button>
      {help && <p role="status" className="mt-2 max-w-[50ch] text-sm text-t2">{help}</p>}
    </div>
  );
}
