export interface SubmitResponse {
  runId: string;
  game: string;
  mode: string;
  score: number;
  rating: number;
  status: 'verified' | 'flagged';
  unranked: boolean;
  isPb: boolean;
  xp: { base: number; performance: number; pb: number; daily: number; streakBonus: number; total: number };
  level: { before: number; after: number; toNext: number };
  streak: { current: number; longest: number };
  unlocked: { id: string; name: string }[];
  rank: { board: string; position: number; eligible: boolean } | null;
}

export type ServerState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'offline' }
  | { status: 'error'; message: string }
  | { status: 'ok'; data: SubmitResponse };

export async function api<T>(path: string, opts: { token?: string | null; body?: unknown; method?: string } = {}): Promise<T> {
  const res = await fetch(path, {
    method: opts.method ?? (opts.body ? 'POST' : 'GET'),
    headers: { 'content-type': 'application/json', ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? 'request_failed');
  return data as T;
}
