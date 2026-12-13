import { NextResponse } from 'next/server';
import { z } from 'zod';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase/admin';
import { ACHIEVEMENTS, achievementName, type Ctx } from '@/lib/server/achievements';
import { ENGINES } from '@/lib/server/engines';
import { HttpError, fail, rateLimit, verify } from '@/lib/server/http';
import { levelFromXp, nextStreak, xpFor, type Streak } from '@/lib/server/progress';
import { GAMES, boardPath, getGame } from '@/lib/games/registry';
import type { GameId, Mode } from '@/lib/games/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const Body = z.object({
  sessionId: z.string().min(10).max(80),
  inputs: z.array(z.object({ t: z.number().finite(), k: z.string().max(16), v: z.union([z.number(), z.string().max(4)]).optional() })).max(2000),
});

const zeroRatings = () => Object.fromEntries(GAMES.map((g) => [g.id, 0])) as Record<GameId, number>;

export async function POST(req: Request) {
  try {
    const caller = (await verify(req))!;
    rateLimit(`submit:${caller.uid}`);
    const body = Body.parse(await req.json());
    const db = adminDb();
    const now = Date.now();
    const day = new Date(now).toISOString().slice(0, 10);
    const sessRef = db.doc(`runSessions/${body.sessionId}`);
    const userRef = db.doc(`users/${caller.uid}`);
    const runId = db.collection('runs_tmp').doc().id;

    const out = await db.runTransaction(async (tx) => {
      const s = await tx.get(sessRef);
      if (!s.exists) throw new HttpError(404, 'session_not_found');
      const sd = s.data()!;
      if (sd.uid !== caller.uid) throw new HttpError(403, 'forbidden');
      if (sd.consumed) throw new HttpError(409, 'session_consumed');
      if (sd.expiresAt < now) throw new HttpError(410, 'session_expired');

      const game = sd.game as GameId;
      const mode = sd.mode as Mode;
      const meta = getGame(game)!;
      const lastT = body.inputs.reduce((m, i) => Math.max(m, i.t), 0);
      const res = ENGINES[game].replay(sd.seed, body.inputs);

      // A run cannot have lasted longer than the time since the server issued the session.
      if (!res.valid || lastT > now - sd.issuedAt + 1500) {
        tx.update(sessRef, { consumed: true });
        return { invalid: true as const, flags: res.valid ? ['time_mismatch'] : res.flags };
      }

      const uSnap = await tx.get(userRef);
      const statsRef = db.doc(`users/${caller.uid}/stats/${game}`);
      const stSnap = await tx.get(statsRef);
      const u = uSnap.data() ?? {};
      const st = stSnap.data() ?? {};

      const blocking = res.flags.filter((f) => f !== 'unranked_accuracy');
      const flagged = blocking.length > 0;
      const unranked = res.flags.includes('unranked_accuracy');
      const counts = mode !== 'practice' && !flagged && !unranked;

      // A best or rating earned under older rules of a game no longer counts.
      const version = ENGINES[game].version;
      const stale = (st.v ?? 1) !== version;
      const prevBest: number | null = stale ? null : st.best ?? null;
      const better = prevBest === null || (meta.lowerIsBetter ? res.score < prevBest : res.score > prevBest);
      const isPb = counts && better && (meta.lowerIsBetter || res.score > 0);

      const todayRuns: number = st.todayKey === day ? st.todayRuns ?? 0 : 0;
      const xpEligible = counts && todayRuns < 10;
      const prevStreak: Streak = u.streak ?? { current: 0, longest: 0, lastDay: null };
      const streak = counts ? nextStreak(prevStreak, day) : prevStreak;
      const xp = xpFor({ eligible: xpEligible, rating: res.rating, isPb, firstDaily: xpEligible && mode === 'daily', streak: prevStreak.current });

      const totalXP: number = (u.totalXP ?? 0) + xp.total;
      const lv = levelFromXp(totalXP);
      const prevLevel = levelFromXp(u.totalXP ?? 0).level;
      const ratings: Record<GameId, number> = { ...zeroRatings(), ...(u.ratings ?? {}) };
      if (stale) ratings[game] = 0;
      if (isPb) ratings[game] = Math.max(ratings[game], res.rating);
      const totalRating = GAMES.reduce((a, g) => a + ratings[g.id], 0);
      const played: Record<GameId, number> = { ...zeroRatings(), ...(u.played ?? {}) };
      if (counts) played[game] += 1;
      const runs = (u.runs ?? 0) + (counts ? 1 : 0);
      const dailiesDone = (u.dailiesDone ?? 0) + (counts && mode === 'daily' ? 1 : 0);

      const have = new Set<string>(u.achievements ?? []);
      const ctx: Ctx = { runs, level: lv.level, streak: streak.current, dailiesDone, totalRating, ratings, played };
      const unlocked = counts ? ACHIEVEMENTS.filter((a) => !have.has(a.id) && a.test(ctx)).map((a) => a.id) : [];

      const placeholder = !u.displayName || (String(u.displayName).startsWith('Player ') && !!caller.name);
      const displayName: string = placeholder ? caller.name ?? `Player ${caller.uid.slice(0, 4)}` : u.displayName;
      const nowTs = Timestamp.fromMillis(now);

      tx.update(sessRef, { consumed: true });
      tx.set(db.doc(`users/${caller.uid}/runs/${runId}`), {
        game, mode, score: res.score, rating: res.rating, xp: xp.total, status: flagged ? 'flagged' : 'verified',
        flags: res.flags, summary: res.summary, engineVersion: ENGINES[game].version, createdAt: nowTs,
      });
      tx.set(db.doc(`runLogs/${runId}`), { uid: caller.uid, game, seed: sd.seed, inputs: body.inputs, expireAt: Timestamp.fromMillis(now + 30 * 86_400_000) });
      tx.set(statsRef, {
        v: version,
        ...(stale && !isPb ? { best: FieldValue.delete(), bestRating: FieldValue.delete(), bestAt: FieldValue.delete() } : {}),
        ...(isPb ? { best: res.score, bestRating: res.rating, bestAt: nowTs } : {}),
        plays: (st.plays ?? 0) + 1,
        ...(counts ? { recentScores: [...(st.recentScores ?? []), res.score].slice(-20), todayKey: day, todayRuns: todayRuns + 1 } : {}),
      }, { merge: true });
      tx.set(userRef, {
        displayName, isAnonymous: caller.anon, createdAt: u.createdAt ?? nowTs, updatedAt: nowTs,
        totalXP, level: lv.level, ratings, totalRating, played, runs, dailiesDone, streak,
        achievements: [...have, ...unlocked],
      }, { merge: true });

      const entry = (score: number) => ({ uid: caller.uid, displayName, level: lv.level, score, rating: res.rating, achievedAt: nowTs, runId });
      const eligible = !caller.anon && counts;
      if (eligible && isPb) tx.set(db.doc(`${boardPath(game)}/${caller.uid}`), entry(res.score));
      if (eligible && isPb && GAMES.every((g) => played[g.id] > 0)) tx.set(db.doc(`leaderboards/global/entries/${caller.uid}`), entry(totalRating));
      if (eligible && mode === 'daily') tx.set(db.doc(`leaderboards/daily-${day}/entries/${caller.uid}`), entry(res.score));

      return {
        invalid: false as const, game, mode, day, score: res.score, rating: res.rating, summary: res.summary,
        status: flagged ? 'flagged' : 'verified', unranked, isPb, prevBest, xp, level: { before: prevLevel, after: lv.level, toNext: lv.toNext },
        streak: { current: streak.current, longest: streak.longest }, unlocked: unlocked.map((id) => ({ id, name: achievementName(id) })),
        eligible, lowerIsBetter: meta.lowerIsBetter,
      };
    });

    if (out.invalid) return NextResponse.json({ error: 'replay_invalid', flags: out.flags }, { status: 422 });

    // Rank: number of entries strictly better than this score, plus one.
    let rank: { board: string; position: number; eligible: boolean } | null = null;
    if (out.mode !== 'practice' && out.status === 'verified' && !out.unranked) {
      const board = out.mode === 'daily' ? `daily-${out.day}` : out.game;
      const ref = db.collection(boardPath(board));
      const better = await ref.where('score', out.lowerIsBetter ? '<' : '>', out.score).count().get();
      rank = { board, position: better.data().count + 1, eligible: out.eligible };
    }
    return NextResponse.json({ runId, ...out, rank });
  } catch (e) {
    return fail(e);
  }
}
