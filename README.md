# Cofounder Crash Test

**You think you're aligned. Prove it.**

Two would-be cofounders play through a fictional startup disaster on their own phones. Each picks what they'd do and guesses what their partner picked. Then the crash report shows where you clash.

**Play it:** [cofounder-crash-test.apps.grok.bot](https://cofounder-crash-test.apps.grok.bot)

| Landing | Scenario | Crash report |
| --- | --- | --- |
| ![Landing](docs/landing.png) | ![Scenario](docs/scenario.png) | ![Crash report](docs/reveal.png) |

## How it works

1. Start a test and send the invite link to your partner.
2. For each scenario, choose your move and predict theirs. Answers stay private.
3. When both finish, get your alignment score, mind-reading score, verdict, and a checklist of things to talk through.
4. Share the report on X or hide the detailed answers.

## Stack

Next.js (App Router), React, TypeScript, Postgres (PGlite locally), Playwright. No accounts and no AI APIs: scenarios and scoring are hand-written and deterministic.

## Run locally

```bash
npm install
env -u DATABASE_URL npm run dev   # http://127.0.0.1:3000
npm run test:e2e                  # with the app running
```

<sub>Playful verdict only. Not a binding partnership decision.</sub>
