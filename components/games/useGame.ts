'use client';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { api, type ServerState, type SubmitResponse } from '@/lib/api';
import { AudioKit } from '@/lib/audio';
import { bestKey, getGame } from '@/lib/games/registry';
import type { GameId, Mode, RunInput } from '@/lib/games/types';
import { readNum, readStr, writeStr } from '@/lib/storage';

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export function useGame(id: GameId, mode: Mode = 'ranked') {
  const meta = getGame(id)!;
  const auth = useAuth();
  const [best, setBest] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [server, setServer] = useState<ServerState>({ status: 'idle' });
  const bestRef = useRef<number | null>(null);
  const audio = useRef<AudioKit>(new AudioKit());
  const sessionId = useRef<string | null>(null);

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

  /** Asks the server for a seed. If the server is unreachable the game still works locally. */
  async function begin(): Promise<string> {
    sessionId.current = null;
    setServer({ status: 'idle' });
    try {
      const token = await auth.getToken();
      if (!token) return crypto.randomUUID();
      const r = await api<{ sessionId: string; seed: string }>('/api/runs/start', { token, body: { game: id, mode } });
      sessionId.current = r.sessionId;
      return r.seed;
    } catch (e) {
      setServer({ status: 'error', message: (e as Error).message });
      return crypto.randomUUID();
    }
  }

  /** Sends the recorded inputs. The server replays them and decides the score, XP and rank. */
  async function submit(inputs: RunInput[]) {
    if (!sessionId.current) { setServer((s) => (s.status === 'error' ? s : { status: 'offline' })); return; }
    setServer({ status: 'pending' });
    try {
      const token = await auth.getToken();
      const data = await api<SubmitResponse>('/api/runs/submit', { token, body: { sessionId: sessionId.current, inputs } });
      setServer({ status: 'ok', data });
    } catch (e) {
      setServer({ status: 'error', message: (e as Error).message });
    }
  }

  /** Saves a personal best on this device when the result is valid and better. */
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

  return { meta, best, muted, toggleMute, audio, record, begin, submit, server };
}
