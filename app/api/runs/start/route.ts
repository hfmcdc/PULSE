import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Timestamp } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase/admin';
import { dailyGame, seedFor, utcDay } from '@/lib/server/daily';
import { ENGINES } from '@/lib/server/engines';
import { HttpError, fail, rateLimit, verify } from '@/lib/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const Body = z.object({
  game: z.enum(['reflex', 'memory', 'logic', 'speed', 'strategy']),
  mode: z.enum(['ranked', 'practice', 'daily']).default('ranked'),
});

export async function POST(req: Request) {
  try {
    const caller = (await verify(req))!;
    rateLimit(`start:${caller.uid}`);
    const { game, mode } = Body.parse(await req.json());
    const db = adminDb();
    const day = utcDay();
    const sessionId = crypto.randomUUID();
    let seed: string;

    if (mode === 'daily') {
      if (dailyGame(day) !== game) throw new HttpError(409, 'not_todays_game');
      try {
        // create() fails if it already exists, so a second attempt is refused atomically
        await db.doc(`users/${caller.uid}/daily/${day}`).create({ sessionId, at: Timestamp.now() });
      } catch (e) {
        if ((e as { code?: number }).code === 6) throw new HttpError(409, 'daily_already_played');
        throw e;
      }
      seed = seedFor(`daily:${day}:${game}`);
    } else {
      seed = seedFor(`session:${sessionId}`);
    }

    const now = Date.now();
    await db.doc(`runSessions/${sessionId}`).set({
      uid: caller.uid, game, mode, seed, day, issuedAt: now, expiresAt: now + 15 * 60_000,
      consumed: false, engineVersion: ENGINES[game].version,
    });
    return NextResponse.json({ sessionId, seed, mode, expiresAt: now + 15 * 60_000, engineVersion: ENGINES[game].version });
  } catch (e) {
    return fail(e);
  }
}
