# Cofounder Crash Test

Two founders play through a fictional startup disaster, then see where they actually clash.

**Play it:** [https://cofounder-crash-test.apps.grok.bot](https://cofounder-crash-test.apps.grok.bot)

One founder starts a test and sends an invite. Both play on their own phones. Answers stay hidden until both finish. The crash report shows alignment, how well each person read the other, a verdict, and what to talk about before anyone signs anything.

## Screenshots

| Landing | Scenario | Crash report |
| --- | --- | --- |
| ![Landing page](docs/landing.png) | ![Scenario and invite](docs/scenario.png) | ![Crash report](docs/reveal.png) |

## How it plays

1. Founder A enters a name, an optional startup name, and a pack.
2. A shares the invite link and can start right away.
3. Each scenario is two private taps: your call, then what you think your partner picked.
4. The crash report unlocks when both founders finish.

Packs: **Seed Stage Meltdown** (10 scenarios) and **Hackathon Weekend** (8 scenarios).

## Run locally

```bash
npm install
env -u DATABASE_URL npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

```bash
npm run test:e2e
```

Playful crash report only. Not a binding partnership decision.
