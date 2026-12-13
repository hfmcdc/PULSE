import { NextResponse } from 'next/server';
import { z } from 'zod';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase/admin';
import { HttpError, fail, rateLimit, verify } from '@/lib/server/http';
import { validateName } from '@/lib/server/moderation';
import { plain } from '@/lib/server/plain';
import { utcDay } from '@/lib/server/daily';
import { GAMES, boardPath } from '@/lib/games/registry';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const c = (await verify(req))!;
    const db = adminDb();
    const [uSnap, stats, runs] = await Promise.all([
      db.doc(`users/${c.uid}`).get(),
      db.collection(`users/${c.uid}/stats`).get(),
      db.collection(`users/${c.uid}/runs`).orderBy('createdAt', 'desc').limit(20).get(),
    ]);
    const u = uSnap.data();
    return NextResponse.json(plain({
      exists: uSnap.exists,
      anonymous: c.anon,
      user: u ? {
        displayName: u.displayName, totalXP: u.totalXP ?? 0, ratings: u.ratings ?? {}, totalRating: u.totalRating ?? 0,
        streak: u.streak ?? { current: 0, longest: 0, lastDay: null }, runs: u.runs ?? 0, dailiesDone: u.dailiesDone ?? 0,
        achievements: u.achievements ?? [], played: u.played ?? {},
      } : null,
      // Hides a Strategy best from before the game got harder.
      stats: Object.fromEntries(stats.docs.map((d) => [d.id, d.id === 'strategy' && d.get('v') !== 2 ? { ...d.data(), best: undefined, bestRating: undefined } : d.data()])),
      recent: runs.docs.map((d) => ({ id: d.id, ...d.data() })),
    }));
  } catch (e) {
    return fail(e);
  }
}

const Patch = z.object({ displayName: z.string().max(60) });

export async function PATCH(req: Request) {
  try {
    const c = (await verify(req))!;
    rateLimit(`profile:${c.uid}`, 10);
    const { displayName } = Patch.parse(await req.json());
    const v = validateName(displayName);
    if (!v.ok) throw new HttpError(400, v.reason);
    const db = adminDb();
    await db.doc(`users/${c.uid}`).set({ displayName: v.name, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    // Keep existing leaderboard rows in sync.
    const boards = ['global', ...GAMES.map((g) => g.id), `daily-${utcDay()}`];
    await Promise.all(boards.map(async (b) => {
      const ref = db.doc(`${boardPath(b)}/${c.uid}`);
      if ((await ref.get()).exists) await ref.update({ displayName: v.name });
    }));
    return NextResponse.json({ displayName: v.name });
  } catch (e) {
    return fail(e);
  }
}
