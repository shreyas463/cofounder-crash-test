# Cofounder Crash Test

Two people survive a fictional startup disaster together, then find out where they would clash. No accounts. One founder starts a test, shares an invite, and both play asynchronously. When both finish, the app reveals alignment, mind-reading, a verdict, and the conversations to have before anyone signs anything.

## Play

1. Founder A enters a name, optional startup name, and a scenario pack.
2. A gets an invite link and can start immediately.
3. Each scenario has two private taps: what you would do, then what you think your partner picked.
4. The crash report unlocks when both founders finish.
5. Share the report, hide detailed answers, or run another test.

## Architecture

- Next.js App Router for pages and API routes.
- Postgres in production, declared with `cursor-app.json`. Local development uses PGlite through `lib/db.ts`.
- Sessions, invite codes, hashed player tokens, answers, and rate limits live in `migrations/001_init.sql`.
- Scenario packs and discussion prompts are hand-written in `lib/scenarios.ts`. Scoring is deterministic in `lib/scoring.ts`. No AI APIs.
- Player seats are bearer tokens stored in the browser. The server keeps only SHA-256 hashes.
- Public results are readable by session id. Detailed answers can be hidden; founders with a token still see the full report.
- Link previews use `/og.jpg` on the landing page and `/api/og/[id]` on a finished report.

## Local

```bash
npm install
env -u DATABASE_URL npm run dev
```

Session creation is rate-limited. Names are length-limited and stripped of control characters.
