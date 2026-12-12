import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { dailyGame, utcDay } from '@/lib/server/daily';
import { HttpError, fail, verify } from '@/lib/server/http';
import { getGame } from '@/lib/games/registry';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: { board: string } }) {
  try {
    let board = params.board;
    if (board === 'daily') board = `daily-${utcDay()}`;
    let lower = false;
    if (board.startsWith('daily-')) {
      if (!/^daily-\d{4}-\d{2}-\d{2}$/.test(board)) throw new HttpError(400, 'bad_board');
      lower = !!getGame(dailyGame(board.slice(6)))?.lowerIsBetter;
    } else if (board !== 'global') {
      const g = getGame(board);
      if (!g) throw new HttpError(404, 'unknown_board');
      lower = g.lowerIsBetter;
    }
    const db = adminDb();
    const col = db.collection(`leaderboards/${board}/entries`);
    const snap = await col.orderBy('score', lower ? 'asc' : 'desc').orderBy('achievedAt', 'asc').limit(100).get();
    const rows = snap.docs.map((d, i) => ({ rank: i + 1, uid: d.id, name: d.get('displayName'), level: d.get('level'), score: d.get('score') }));

    const caller = await verify(req, true);
    let me: { rank: number; score: number } | null = null;
    if (caller) {
      const mine = await col.doc(caller.uid).get();
      if (mine.exists) {
        const score = mine.get('score') as number;
        const better = await col.where('score', lower ? '<' : '>', score).count().get();
        me = { rank: better.data().count + 1, score };
      }
    }
    // Do not expose raw uids except the caller's own row.
    return NextResponse.json({ board, lowerIsBetter: lower, rows: rows.map(({ uid, ...r }) => ({ ...r, you: caller?.uid === uid })), me });
  } catch (e) {
    return fail(e);
  }
}
