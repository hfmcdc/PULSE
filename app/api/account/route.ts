import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { fail, rateLimit, verify } from '@/lib/server/http';
import { plain } from '@/lib/server/plain';
import { GAMES } from '@/lib/games/registry';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Data export: everything stored about the caller. */
export async function GET(req: Request) {
  try {
    const c = (await verify(req))!;
    rateLimit(`export:${c.uid}`, 5);
    const db = adminDb();
    const [user, stats, runs] = await Promise.all([
      db.doc(`users/${c.uid}`).get(),
      db.collection(`users/${c.uid}/stats`).get(),
      db.collection(`users/${c.uid}/runs`).orderBy('createdAt', 'desc').limit(1000).get(),
    ]);
    return NextResponse.json(plain({
      exportedAt: new Date().toISOString(), uid: c.uid, user: user.data() ?? null,
      stats: Object.fromEntries(stats.docs.map((d) => [d.id, d.data()])), runs: runs.docs.map((d) => ({ id: d.id, ...d.data() })),
    }));
  } catch (e) {
    return fail(e);
  }
}

const Del = z.object({ confirm: z.literal('DELETE') });

/** Deletes the account, all stored game data and leaderboard rows. */
export async function DELETE(req: Request) {
  try {
    const c = (await verify(req))!;
    rateLimit(`delete:${c.uid}`, 3);
    Del.parse(await req.json());
    const db = adminDb();
    const writer = db.bulkWriter();

    const known = ['global', ...GAMES.map((g) => g.id)];
    known.forEach((b) => writer.delete(db.doc(`leaderboards/${b}/entries/${c.uid}`)));
    // Daily boards and any other rows (needs the entries.uid collection-group index from firestore.indexes.json)
    const rows = await db.collectionGroup('entries').where('uid', '==', c.uid).get();
    rows.docs.forEach((d) => writer.delete(d.ref));
    for (const col of ['runLogs', 'runSessions']) {
      const snap = await db.collection(col).where('uid', '==', c.uid).get();
      snap.docs.forEach((d) => writer.delete(d.ref));
    }
    await writer.close();
    await db.recursiveDelete(db.doc(`users/${c.uid}`));
    await adminAuth().deleteUser(c.uid);
    return NextResponse.json({ deleted: true });
  } catch (e) {
    return fail(e);
  }
}
