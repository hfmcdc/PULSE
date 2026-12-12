import 'server-only';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { adminAuth } from '@/lib/firebase/admin';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export interface Caller { uid: string; anon: boolean; name?: string }

export async function verify(req: Request, optional = false): Promise<Caller | null> {
  const m = (req.headers.get('authorization') ?? '').match(/^Bearer (.+)$/);
  if (!m) { if (optional) return null; throw new HttpError(401, 'unauthenticated'); }
  try {
    const d = await adminAuth().verifyIdToken(m[1]);
    return { uid: d.uid, anon: d.firebase?.sign_in_provider === 'anonymous', name: typeof d.name === 'string' ? d.name : undefined };
  } catch {
    if (optional) return null;
    throw new HttpError(401, 'unauthenticated');
  }
}

export function fail(e: unknown) {
  if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
  if (e instanceof ZodError) return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  console.error(e);
  return NextResponse.json({ error: 'server_error' }, { status: 500 });
}

const hits = new Map<string, number[]>();
/** Per-instance limiter. Replace with Redis (Upstash) before heavy public traffic. */
export function rateLimit(key: string, max = 40, windowMs = 60_000) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) throw new HttpError(429, 'rate_limited');
  arr.push(now);
  hits.set(key, arr);
}
