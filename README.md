# Cofounder Crash Test

Two people who might build a company together play through a fictional startup disaster, then see where they actually clash.

One founder starts a test, sends an invite, and both play on their own phones. Answers stay private until both finish. The crash report shows alignment, how well each person predicted the other, a verdict, and the conversations to have before anyone signs anything.

**Live URL:** https://cofounder-crash-test.apps.grok.bot

The published app is private until you change who can open it. A partner has to sign in before an invite link will open.

Source for the portfolio copy: [github.com/shreyas463/cofounder-crash-test](https://github.com/shreyas463/cofounder-crash-test)

## Screenshots

| Landing | Start a test | Scenario |
| --- | --- | --- |
| ![Landing page](docs/landing.png) | ![Start form](docs/start-form.png) | ![Scenario and invite](docs/scenario.png) |

| Join | Crash report | Share |
| --- | --- | --- |
| ![Join invite](docs/join.png) | ![Reveal](docs/reveal.png) | ![Share actions](docs/reveal-share.png) |

## How it plays

1. Founder A enters a display name, an optional startup name, and a scenario pack.
2. A gets a unique invite link and can start immediately.
3. Each scenario has two private taps: what you would do, then what you think your partner picked.
4. The crash report unlocks when both founders finish.
5. Share the report on X, download the crash-report card, hide detailed answers, or run another test.

There are two hand-written packs: **Seed Stage Meltdown** (10 scenarios) and **Hackathon Weekend** (8 scenarios). No accounts and no AI APIs.

## Tests

With the app running on port 3000:

```bash
npm run test:e2e
```

Set `BASE_URL` to run the same two-player flow against another host.

## Stack

- Next.js App Router, React, and TypeScript
- Postgres in production, declared in `cursor-app.json`
- PGlite for local development through `lib/db.ts`
- Hand-written scenario content and deterministic scoring

## Architecture

- Pages and API routes live in the Next.js App Router.
- `migrations/001_init.sql` stores sessions, invite codes, hashed player tokens, answers, and rate limits.
- A player seat is a bearer token kept in the browser. The server stores only a SHA-256 hash.
- `lib/scenarios.ts` holds the packs and discussion prompts. `lib/scoring.ts` computes alignment, mind-reading, the verdict, and the talk-about checklist.
- Anyone with a results URL can see scores and the verdict. A founder can hide detailed answers from the public share; players with a token still see the full report.
- Link previews use `/og.jpg` on the landing page and `/api/og/[id]` on a finished report. Absolute Open Graph URLs are built from the request host, or from `PUBLIC_APP_URL` when that is set.
- Session creation is rate-limited. Names are length-limited and stripped of control characters.

## Run locally

```bash
npm install
env -u DATABASE_URL npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Local data stays in `.pglite/`.

```bash
env -u DATABASE_URL npm run build
env -u DATABASE_URL npm start
```

Playful crash report only. Not a binding partnership decision.
