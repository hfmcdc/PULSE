'use client';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { BadgeShare } from '@/components/BadgeShare';
import { api } from '@/lib/api';
import { badgeInfo, badgeUrl } from '@/lib/badges';

const COLORS = ['#C6FF3D', '#FF4D5E', '#8B5CF6', '#22D3EE', '#FFB938', '#FF6FB5'];

/** Full-screen "New badge" moment after a run. */
export function BadgeCelebration({ ids }: { ids: string[] }) {
  const { getToken } = useAuth();
  const ref = useRef<HTMLDialogElement>(null);
  const [n, setN] = useState(0);
  const [sharing, setSharing] = useState(false);
  const [done, setDone] = useState(false);
  const [player, setPlayer] = useState('A player');

  useEffect(() => { if (ref.current && !ref.current.open) ref.current.showModal(); }, []);
  useEffect(() => {
    (async () => {
      try {
        const d = await api<{ user: { displayName: string } | null }>('/api/profile', { token: await getToken() });
        if (d.user?.displayName) setPlayer(d.user.displayName);
      } catch { /* the picture then says "A player" */ }
    })();
  }, [getToken]);

  if (done) return null;
  const id = ids[n];
  const last = n === ids.length - 1;

  return (
    <dialog ref={ref} onClose={(e) => { if (e.target === ref.current) setDone(true); }} aria-label="New badge"
      className="m-0 h-full max-h-none w-full max-w-none overflow-hidden bg-ink-950/95 p-0 text-t1">
      <style>{`
        @keyframes badge-in { 0% { transform: scale(0) rotate(-200deg) } 70% { transform: scale(1.15) rotate(8deg) } 100% { transform: scale(1) rotate(0) } }
        @keyframes confetti { to { transform: translateY(110vh) rotate(720deg) } }
      `}</style>
      {Array.from({ length: 60 }, (_, i) => (
        <span key={`${id}-${i}`} aria-hidden="true" className="pointer-events-none fixed -top-4 h-3 w-2"
          style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animation: `confetti ${2 + (i % 5) * 0.4}s ${(i % 12) * 0.12}s linear forwards` }} />
      ))}
      <div className="relative flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="font-display text-3xl font-bold text-signal">New badge!</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={id} src={badgeUrl(id)} alt="" className="w-64" style={{ animation: 'badge-in 0.8s ease-out' }} />
        <h2 className="font-display text-2xl font-bold">{badgeInfo(id).name}</h2>
        <p className="text-t2">{badgeInfo(id).requirement}</p>
        <button type="button" onClick={() => setSharing(true)} className="mt-3 w-64 rounded bg-signal px-4 py-3 font-semibold text-ink-950">Share badge</button>
        <button type="button" onClick={() => (last ? ref.current?.close() : setN(n + 1))} className="w-64 rounded border border-line px-4 py-3 font-semibold">
          {last ? 'Continue' : `Next badge (${n + 1} of ${ids.length})`}
        </button>
      </div>
      {sharing && <BadgeShare id={id} player={player} onClose={() => setSharing(false)} />}
    </dialog>
  );
}
