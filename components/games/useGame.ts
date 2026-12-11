'use client';
import { useEffect, useRef, useState } from 'react';
import { AudioKit } from '@/lib/audio';
import { bestKey, getGame } from '@/lib/games/registry';
import type { GameId } from '@/lib/games/types';
import { readNum, readStr, writeStr } from '@/lib/storage';

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export function useGame(id: GameId) {
  const meta = getGame(id)!;
  const [best, setBest] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const bestRef = useRef<number | null>(null);
  const audio = useRef<AudioKit>(new AudioKit());

  useEffect(() => {
    const b = readNum(bestKey(id));
    bestRef.current = b;
    setBest(b);
    const m = readStr('pulse.muted') === '1';
    setMuted(m);
    audio.current.muted = m;
  }, [id]);

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    audio.current.muted = m;
    writeStr('pulse.muted', m ? '1' : '0');
  };

  /** Saves a personal best when the result is valid and better. Returns text for the result screen. */
  const record = (score: number, valid: boolean) => {
    const prev = bestRef.current;
    const better = prev === null || (meta.lowerIsBetter ? score < prev : score > prev);
    const worthSaving = valid && better && (meta.lowerIsBetter || score > 0);
    if (worthSaving) { bestRef.current = score; setBest(score); writeStr(bestKey(id), String(score)); }
    if (prev === null) return { text: worthSaving ? 'First result recorded.' : 'No result recorded.', tone: 'text-t2' };
    if (worthSaving) {
      const d = Math.abs(score - prev);
      return { text: meta.lowerIsBetter ? `New best. ${fmt(d)} ${meta.unit} faster.` : `New best. ${fmt(d)} more than before.`, tone: 'text-success' };
    }
    if (score === prev) return { text: 'Matched your best.', tone: 'text-t2' };
    return { text: `Your best is ${fmt(prev)} ${meta.unit}.`, tone: 'text-t2' };
  };

  return { meta, best, muted, toggleMute, audio, record };
}
