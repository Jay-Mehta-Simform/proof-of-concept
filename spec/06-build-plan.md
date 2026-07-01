# Chronicles — 06 · Build Plan, Ownership & Demo

> How ~20 people build this without colliding, in what order, and exactly what the 5-minute demo must show. Tiers are defined in `00 §5`.

---

## 1. The critical path (everything hinges on this order)

```
   [CORE TEAM]  freeze the Module contract + capture loop  ◄── unblocks the 4 module owners
        │            (03 §9: types, run harness, fixture harness, findings→questions→capture)
        ▼
   prove the loop closes with IntentDrift end-to-end (P0)
        │
        ├──► module owners build in isolation against fixtures (03 §7)
        ├──► web team builds Inbox / SoT / Timeline against seeded data
        └──► mobile team builds the answer flow against the API
```

**Rule #1:** nobody waits on a running platform. Module owners use the **fixture harness**; UI teams use **seeded data**. The only true dependency is the **frozen contract + run/fixture harness**, which the core team ships first.

**Rule #2:** domain logic is framework-agnostic (`01 §8`) so the (deferred) API-split stays cheap and people don't collide in Next route files.

## 2. Ownership lanes

| Lane | Owns | Key files |
|------|------|-----------|
| **Core / platform** | Contract, run + fixture harness, capture pipeline, SoT/git ops, jobs, routing, Drizzle schema, API | `03`, `02 §13` |
| **Web shell + surfaces** | App shell, Inbox/Radar, Source of Truth, Timeline, Catch me up, Modules, Connectors, Settings, palette + Ask-the-SoT | `05` |
| **Mobile** | Expo app: persona PIN, polled question list, one-tap answer | `01 §6`, `05 §10` |
| **Connectors/MCP** | Wiring GitHub/Jira/Confluence MCPs into runs; Action-Item filing + link-back | `01 §7` |
| **Module: IntentDrift** | (often the core lead) reverse-spec + comparison prompts, sensitivity | `04 §1` |
| **Module: Audit** | audit prompt + rulesets | `04 §2` |
| **Module: ComplianceCheck** | compliance prompt + standard selection | `04 §3` |
| **Module: ResourceLocator** | suggestion prompt | `04 §4` |
| **Module: Transcription** | extraction prompt, owner-hint inference | `04 §5` |
| **Module: SpecSync** | scope config, SoT-as-query search, links, reconcile prompt | `04 §6` |

Remaining people: demo/QA, polish, "Ask the SoT", observability dashboards, fresh-project/empty states.

## 3. Build order within tiers

1. **P0 first, fully:** onboarding job → SoT git baseline → IntentDrift (PR picker → findings) → Open-Questions routing → Decision Capture → SoT heal commit → Inbox shows it → **mobile answers it** → heal reflects in SoT + Timeline. *When this works end-to-end, the project is demo-viable.*
2. **P1 breadth in parallel:** the other five modules (each owner, against fixtures), the Modules surface with real observability, Connectors, multi-project, Catch me up, role-preset filters, Jira Action-Items.
3. **P2 polish:** Focus mode + digest, module mute, Ask-the-SoT grounded answer, density/presentation prefs.
4. **Later (specced, not built):** dark theme, SpecSync push-out, transcription depth beyond the module, extra citation kinds, real auth.

## 4. Demo-scenario requirements (pick the actual repo at hackathon time)

The hero demo is unscripted-looking but de-risked. The chosen repo + PR **must** satisfy:

1. **Ingestible docs** — a README or `/docs` (or a Confluence space) substantial enough to produce a real baseline SoT.
2. **A curated baseline SoT** — committed at onboarding, containing **one crisp, testable claim** (e.g. "refresh tokens expire after 15 minutes") in a known section, so the contradiction is unambiguous on screen.
3. **A real PR whose diff unambiguously contradicts exactly that claim** (e.g. changes the token TTL to 24h). Real PR, real author → real persona routing. **Ideal: an AI-agent-authored PR** (a coding-agent/bot commit, or a PR you generate with a coding agent) — it makes the "AI ships fast and doesn't update the docs" pain literal rather than asserted (see §5 alternative framing).
4. **A persona for the PR author** seeded from the repo's authors, reachable on the mobile app. If the PR was authored by an agent/bot, route instead to the **human persona who owns that area** (blame-based) — "the agent shipped it, but you own it."
5. **A fallback** — the "Scan latest commits" path produces the same drift if the PR picker misbehaves.
6. **Pre-confirmed SpecSync link (optional second beat)** — one SoT↔Confluence link so a "Sync now" yields a clean divergence.

> Prefer a *real* repo over a purpose-built one (more convincing to judges), but the curated baseline + known PR make it reliable either way.

## 5. The 5-minute demo script

1. **(0:00) The problem, in one breath.** "Code drifts from the docs; the *why* gets lost. Chronicles is a second inbox that keeps your specs true and never loses a decision — built on Claude Code."
2. **(0:30) Show the calm Inbox** for the demo project (quiet by default), and the **Source of Truth** with the 15-minute-token claim, cited.
3. **(1:15) Run IntentDrift on the PR.** PR picker → Run → job progresses → a **blocking drift** appears: stated spec (15m) vs actual code (24h). Open **"under the hood"** briefly — *real* Claude Code steps/cost.
4. **(2:15) It routed to the owner.** Switch to the **phone**: the question is waiting; **one tap — "Deliberate, keep 24h."**
5. **(3:00) Watch it heal, live.** Back on the desktop (it polled): the **SoT section updates** with a diff, the **Timeline** gains an attributed entry (who/why/supersedes), and **Ask the SoT** now answers "24h" citing that decision. *"This isn't search over docs — it maintained itself."*
6. **(4:00) Breadth in 30 seconds.** The **Modules** page: six SDLC steps, same contract, real observability; mention SpecSync keeps the SoT true across Confluence/Jira. Land on: **"Add any SDLC step as a module — the platform does the rest."**
7. **(4:45) North star.** "Ask anything, trust the answer, never lose the why."

### Alternative framing — the agent's PR (use if the repo allows; recommended)
Same mechanics, sharper story — it *demonstrates* the AI-velocity pain the pitch opens with instead of asserting it. Swap the narration on steps 1 and 3:
- **Step 1:** *"This PR wasn't written by a person — a coding agent shipped it, autonomously, and like agents do, it never touched the docs."*
- **Step 3:** *"A human would've needed a reviewer to even notice. Chronicles caught the agent's undocumented change automatically — and because it can't read the agent's intent, it routes one question to the human who owns this area."* (Route to the human blame-owner, not the bot — §4.4.)
- **Heal beat (step 5) gains a line:** *"Now the next agent that touches auth grounds on a spec that's actually true — instead of compounding the drift."* (Closes the humans-*and*-agents thread from the pitch.)

Pick this framing on the day if you can land an agent-authored (or agent-reproducible) PR; otherwise the human-PR script above is the safe default.

## 6. Risk register (hackathon-specific)

| Risk | Mitigation |
|------|-----------|
| Claude Code run is slow/flaky live | Background job + polling; pre-warm the run; the curated baseline keeps the comparison fast |
| Reverse-spec quality varies | Curated demo baseline; IntentDrift judged on flow, not accuracy |
| Mobile↔desktop sync lag | Short poll interval (~2s) during the demo |
| Jira/Confluence MCP auth in a headless/cron context | Keep the demo interactive (logged-in MCP); Action-Items are P1, not the hero |
| 20 people colliding | Frozen contract + fixtures + framework-agnostic `/core`; clear lanes (§2) |
| Scope creep | Tier discipline — P0 must work before anyone polishes P2 |

## 7. Definition of demo-ready
P0 closes the loop live (PR → drift → phone answer → SoT heal + Timeline + Ask-the-SoT citation), on the chosen repo, with the fallback path tested, and at least the Modules surface showing real observability for ≥2 modules.
