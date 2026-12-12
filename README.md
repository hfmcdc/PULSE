# PULSE

Five short skill challenges, one rating. Next.js (App Router), TypeScript, Tailwind CSS.

**Status: all five games playable, local only.** Reflex, Memory, Logic, Speed and Strategy each have a tested deterministic engine and a full UI (instructions, countdown, play, result, personal best). Profile shows records and your PULSE rating. Fair Play page included. Not built yet: Firebase accounts, server-side score verification, XP, streaks, achievements, daily challenge and leaderboards (Phases 3 and 4).

## Firebase setup (one time)

1. Fill `.env.local` (see `.env.example`). `FIREBASE_SERVICE_ACCOUNT_JSON` and `RUN_SEED_SECRET` are secret.
2. Firebase console: Authentication > enable Anonymous, Google, Email/Password. Firestore: create in production mode.
3. Deploy the security rules and indexes (needs `npm i -g firebase-tools`, then `firebase login`):

```bash
firebase deploy --only firestore
```

4. In Firestore > TTL, the `runLogs.expireAt` rule is created by the deploy. Indexes take a few minutes to build.
5. Authentication > Settings > Authorized domains: add your Vercel domain.

## Before public launch

- Edit `lib/site.ts` and set a real `CONTACT_EMAIL`. Have the Privacy and Terms pages reviewed for your country.
- Redeploy the Firestore indexes after pulling this version: `firebase deploy --only firestore` (the account-deletion query needs the new `entries.uid` index).
- Optional: upgrade Firebase to the Blaze plan with a budget alert, then add a TTL policy on `runLogs.expireAt` to auto-delete run logs after 30 days.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # engine unit tests (vitest)
npm run typecheck
npm run build
```

Requires Node 18.18 or newer.

## Project layout

```
app/                     Routes (landing, /play/[game])
components/              Shared UI (Logo, GameGlyph) and game UIs
components/games/        One client component per game
lib/games/rng.ts         Seeded integer-only RNG (no Math.random in engines)
lib/games/types.ts       RunInput, EngineResult, GameEngine contracts
lib/games/registry.ts    The five games, equal weight
lib/games/<game>/        Pure engine + tests. No DOM, no React.
lib/audio.ts             Web Audio helper
```

## The engine rule

Every game is a pure function `replay(seed, inputs) -> result`. The browser uses it for instant feedback; the server will import the same file to verify scores in Phase 4. Do not read the clock, the DOM or `Math.random()` inside `lib/games/`. Any change to scoring or generation must bump `version`.

## Put it on GitHub

1. Create an empty repository on github.com (no README, no .gitignore).
2. In this folder:

```bash
git init
git add .
git commit -m "Initial PULSE prototype"
git branch -M main
git remote add origin https://github.com/<your-username>/pulse.git
git push -u origin main
```

## Deploy on Vercel

Import the GitHub repository at vercel.com/new. The defaults work for Next.js. No environment variables are needed until Phase 3; then copy the keys from `.env.example` into Vercel project settings and `.env.local`. Never commit real keys or service-account files.

## Roadmap

- [x] Design tokens, logo, game glyphs
- [x] Shared engine contract, Memory game, tests
- [x] Reflex, Logic, Speed, Strategy
- [x] Local profile and PULSE rating, Fair Play page
- [ ] Firebase Auth (anonymous, Google, email), Firestore rules with emulator tests
- [ ] Server run pipeline: start and submit endpoints, XP, ratings, streaks, achievements
- [ ] Leaderboards, daily challenge, profile, settings, legal pages
- [ ] Hardening, closed beta, public launch
