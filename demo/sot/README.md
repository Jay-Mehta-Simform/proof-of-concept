# Self-Healing SoT — working demo

A self-contained, runnable implementation of the **self-healing Source of Truth**
loop specified in [`/docs/self-healing-sot.md`](../../docs/self-healing-sot.md)
and the module model in [`/docs/modules.md`](../../docs/modules.md). The hard,
transferable parts are **real**; the periphery is the cheapest thing that works.
Built to surface implementation challenges before the hackathon.

## The model it implements (ADR-0007/0008)

**Modules propose; the core disposes.** A module only *detects* and *frames
questions* — it never writes the SoT. When a human answers, the **core
SoT-maintainer** (a headless Claude run) decides what/where/how the SoT changes
and the core commits it. Modules are ignorant of SoT structure.

## What's real vs mocked

| Real | Mocked / simplified |
|------|---------------------|
| Headless **Claude Code** runs: reverse-spec, IntentDrift, SpecMaintenance, **and the core maintainer** | The PR source (a local `.diff` fixture) |
| The **SoT git repo** — real commits, authors, diffs, history | The Jira surface (a local `jira-export.json` fixture) |
| **IntentDrift** + **SpecMaintenance** modules (real Claude, emit questions) | Action-item filing (stub prints `CHRON-xxx`) |
| The whole **loop**: question → answer → maintainer → heal/add/remove/action → Timeline | Persistence (JSON file, not Postgres) |
| Routing from owner-hint + manual reassignment; supersession | Auth (seeded personas) |

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:4317
pnpm reset        # wipe .data to start fresh
pnpm smoke        # standalone test of just the Claude integration
```

The model defaults to **sonnet** (cheap/fast — the demo verifies the loop works,
not output quality). Override with `CHRON_MODEL=haiku` or `CHRON_MODEL=opus`.

In the UI: pick a persona ("acting as"), then **1 · Onboard** → **IntentDrift
(PR #142)** or **SpecMaintenance (Jira)** → answer a routed question in the Inbox
→ watch the **Source of Truth** and **Timeline** tabs update.

## The flows it exercises (verified end-to-end)

1. **Onboard / baseline** — reverse-spec the fixture repo → one-fact-one-home
   (TTL factored into `cross-cutting/sessions.md`) → commit baseline (author = PM).
2. **Drift → heal** — IntentDrift emits a question; answering it runs the
   **maintainer**, which locates the canonical section and heals it (commit,
   author = answerer) + Timeline.
3. **Addition** — SpecMaintenance reads the Jira export, finds a decision with no
   SoT home, emits an ADD-style question; the maintainer **creates a new section**
   in the right doc.
4. **Module-agnostic** — both real modules flow through the identical
   question→maintainer pipeline; the core never assumes the source.
5. **Action items + supersession** — an answer can both heal *and* file a ticket;
   re-healing a section supersedes the prior Timeline entry.

## Implementation challenges discovered (the point of this demo)

1. **`--json-schema` is unreliable.** Mitigation that works: ask for JSON in the
   prompt, extract tolerantly, validate with **zod**, retry once.
2. **Variadic flags swallow the prompt.** `--allowedTools`/`--add-dir` consume
   following args → the prompt **must** go via stdin.
3. **Latency & cost force async everywhere.** Each Claude run is tens of seconds.
   *New under this model:* **answering is now itself an AI step** (the maintainer),
   so answering had to become a background job + poll too — it can't be a
   synchronous HTTP request. Onboard, each detect, **and each answer** are one run.
4. **The maintainer is the only writer.** Keeping every SoT mutation behind one
   module-agnostic Claude step (read-only on the SoT; the core does the commit)
   is what preserves never-auto-heal + attribution + one-pipeline across arbitrary
   modules — and lets modules stay ignorant of SoT structure.
5. **Section addressing for heals/adds.** The maintainer returns a heading anchor;
   a miss falls back to *append*. Same fragility as before — worth hardening.
6. **Disposition is a hint, not an effect.** Options carry an optional disposition
   tag; the maintainer reasons over label + disposition + SoT. `not-relevant`
   short-circuits to a dismiss (no maintainer run, no record).
7. **State/concurrency.** The answer job loads the db, runs the ~30s maintainer,
   then writes back only the data collections (never `jobs`) so live progress
   isn't clobbered — fine for single-user; a real build needs Postgres + a queue.

## Layout

```
core/    framework-agnostic domain logic (claude-runner, sot-git, normalize,
         intentdrift, specmaintenance, maintainer, loop, jobs, store, view)
app/     minimal Next.js UI + route handlers
fixtures/ sample repo + PR diffs + jira-export.json + personas
```
