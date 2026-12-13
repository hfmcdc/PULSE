'use client';
import { useEffect, useState } from 'react';
import { getGame } from '@/lib/games/registry';

/* "Beat my score" links look like /play/reflex?beat=303 */

function useChallenge() {
  const [c, setC] = useState<{ id: string; unit: string; lower: boolean; name: string; beat: number | null } | null>(null);
  useEffect(() => {
    const g = getGame(window.location.pathname.split('/')[2] ?? '');
    if (!g) return;
    const n = Number(new URLSearchParams(window.location.search).get('beat'));
    setC({ id: g.id, unit: g.unit, lower: g.lowerIsBetter, name: g.name, beat: n > 0 && n < 100000 ? n : null });
  }, []);
  return c;
}

/** Shown at the top of a game opened from a friend's link. */
export function ChallengeBanner() {
  const c = useChallenge();
  if (!c?.beat) return null;
  return <p className="mx-auto mt-3 max-w-[560px] rounded border border-signal p-3 text-center font-semibold">A friend scored {c.beat} {c.unit}. Can you beat it?</p>;
}

/** Shown on the result screen. */
export function ChallengeButton({ score }: { score: number }) {
  const c = useChallenge();
  const [copied, setCopied] = useState('');
  if (!c || !(score > 0)) return null;
  const won = c.beat !== null && (c.lower ? score < c.beat : score > c.beat);

  async function send() {
    const url = `${window.location.origin}/play/${c!.id}?beat=${score}`;
    const text = `I scored ${score} ${c!.unit} in PULSE ${c!.name}. Can you beat me?`;
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ text, url }); } catch { /* closed by the player */ }
      return;
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied('Link copied. Paste it to your friend.'); }
    catch { setCopied(`Copy this link: ${url}`); }
  }

  return (
    <div className="mb-5">
      {c.beat !== null && <p className="mb-2 font-semibold">{won ? `You beat your friend's ${c.beat} ${c.unit}!` : score === c.beat ? "You tied your friend's score." : `Your friend's ${c.beat} ${c.unit} still stands.`}</p>}
      <button type="button" onClick={send} className="w-full rounded border border-signal px-4 py-3 font-semibold text-signal">Challenge a friend</button>
      {copied && <p role="status" className="mt-2 break-all text-sm text-t2">{copied}</p>}
    </div>
  );
}
