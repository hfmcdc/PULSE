import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { dailyGame, nextReset, utcDay } from '@/lib/server/daily';
import { fail, verify } from '@/lib/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const day = utcDay();
    const caller = await verify(req, true);
    let played = false;
    if (caller) played = (await adminDb().doc(`users/${caller.uid}/daily/${day}`).get()).exists;
    return NextResponse.json({ day, game: dailyGame(day), resetsAt: nextReset(day), played, board: `daily-${day}` });
  } catch (e) {
    return fail(e);
  }
}
