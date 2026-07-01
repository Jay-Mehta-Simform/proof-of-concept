# Chronicles — 00 · Overview & Scope

> **North star:** *Ask anything, trust the answer, never lose the why.*
> The institutional-memory and attention layer for the **non-coding** parts of the software delivery lifecycle. Calm by default, full depth one click away.
>
> *(Product name: **Chronicles**.)*

This is the canonical, build-oriented specification. It supersedes `spec/raw.md` and `spec/user-stories-raw.md` as the source of truth for what we build; those two files are retained, untouched, as the original "raw" vision inputs.

The spec is a numbered set:

| File | Contains |
|------|----------|
| **`00-overview.md`** (this file) | North star, product thesis, the hero loop, scope tiers, what changed from raw.md |
| `01-architecture.md` | Stack, deployment, the Claude-Code engine model, jobs, git, identity, connectors |
| `02-domain-model.md` | Entities, fields, relationships, lifecycles |
| `03-module-contract.md` | The frozen module interface — **the critical path that unblocks everyone** |
| `04-modules.md` | IntentDrift, Audit, ComplianceCheck, ResourceLocator |
| `05-surfaces.md` | Refined product behaviour for every core surface |
| `06-build-plan.md` | Tiers, ownership, the demo-scenario requirements, the 5-minute demo script |

---

## 1. What Chronicles is

Engineering teams don't lose time to *writing* code. They lose it to **everything around the code**: the decision nobody can find the reason for, the spec that quietly drifted out of sync with `main`, the question that sat in a thread for three days, the security finding nobody routed to an owner, the context rebuilt from scratch every Monday.

Chronicles is a **developer's second inbox**: a living **Source of Truth** plus an **attention feed**, that sits across the delivery lifecycle and does what the rest of the toolchain does not:

1. **Grounded answers** — cite a real source or stay silent.
2. **Decision memory** — who decided, when, why, what was rejected, what superseded it.
3. **Living truth / drift detection** — a self-healing loop that closes the gap when code and documented intent diverge.
4. **Proactive radar** — it pushes what needs you; you don't go fishing.
5. **Swappable engines** — every analysis capability is a tunable, replaceable Module.

## 2. The product thesis (read this before anything else)

**Chronicles is a platform built *on top of* Claude Code. We do not reinvent AI plumbing or integrations.**

- Every AI operation is a **headless Claude Code CLI run** (`claude -p …`), not a hand-rolled LLM/RAG pipeline. See `01-architecture.md §3`.
- Every **Connector** is an **MCP server that Claude Code is already connected to** (GitHub, Jira/Atlassian, Confluence, …), surfaced in our UI — not a bespoke integration we build. See `01-architecture.md §7`.
- Therefore **the product is the platform**: the Source of Truth, the decision memory (Timeline), the attention feed, the routing/answer loop, and the trust UX. **The Modules' engine quality is explicitly *not* the point** — a V1 engine is "just a prompt," and a module that raises imperfect findings is fine *as long as the flow works*.

This thesis is why the architecture is small enough to build at a hackathon while still being genuinely real.

## 3. The hero — the self-healing loop (P0)

The one thing the demo must nail, end-to-end and live:

1. **Code changes.** A real PR changes behaviour (e.g. `refreshToken()` now issues 24-hour tokens; the documented expiry was 15 minutes). Nobody updated the docs.
2. **Drift detected.** The IntentDrift module is run against that PR: it reverse-specs the changed files and compares them to the project's **Source of Truth**, finding the contradiction. A **blocking** drift Item appears.
3. **Routed to the owner.** Because business intent can't be inferred, the contradiction becomes **one precise question** routed to the PR author — reachable on the **companion mobile app**.
4. **Answered in one tap.** The owner answers on their phone — *deliberate (the 24h is intended)* or *bug (revert to 15m)*. The answer is captured as an **attributed decision** the moment it's given.
5. **Truth heals.** On *deliberate*: the SoT spec is **committed** (healed) in the project's git repo, a **Timeline** entry is written with attribution, and the change is **citable**. On *bug*: the spec stands and an **Action Item (Jira ticket)** is filed. Either way, **nothing is lost.**

This loop is implemented as the real disposition behind every Item (`05-surfaces.md`), and *also* presented as a guided walkthrough (the "Self-healing loop" screen) for explanation.

## 4. Who it serves

Primary user: the **Developer**. Four other roles each carry a slice of delivery risk: **Tech Lead**, **Project Manager** (project owner — owns configuration), **Product Team**, **QA**. Roles are **presets that tune what surfaces**, not access tiers. (`05-surfaces.md §Settings`.)

## 5. Scope tiers (how the vision maps to the hackathon)

The full vision is documented exhaustively across these files, but the build is tiered. Every feature is tagged **P0 / P1 / Later**.

### P0 — the loop must close, live
- Onboard a project (real: clone → read docs → reverse-spec → commit baseline to SoT git). `01 §5`, `05`.
- The **Module contract** + shared downstream machinery (questions → routing → decision → SoT heal / Action Item). **`03` — the critical path.**
- **IntentDrift** module (PR picker → reverse-spec → compare → drift Items). `04`.
- **Open Questions** routing + **Decision Capture** (Timeline) + **SoT heal** (git commit). `02`, `05`.
- The **companion mobile app**'s answer flow + short-poll delivery. `01 §6`.
- Inbox/Radar showing the routed item; the heal reflected in SoT, Timeline, and "Ask the SoT".

### P1 — makes it credible
- **Audit**, **ComplianceCheck**, **ResourceLocator**, **Transcription**, **SpecSync** modules (even priority, one owner each — all share the `03` contract). `04`.
- Modules surface: Overview / Observability (real run data) / Configure (editable prompts, drift sensitivity, audit rulesets). `05`.
- Connectors surface (GitHub, Jira, Confluence real; rest "coming soon"). `01 §7`, `05`.
- Multi-project + All-projects; **role presets as real feed filters**; Catch me up. `05`.
- Action Items filed to **Jira** via MCP. `01 §7`.

### P2 — light, if time
- Focus mode + digest; module mute as a real filter; "Ask the SoT" grounded answer in the palette/search (cite-or-stay-silent). `05`.

### Later — specced as vision, not built for the hackathon
- Warm **dark theme**.
- **SpecSync bidirectional push** (writing SoT truth back *out* to Confluence/Jira). Inbound reconciliation (3rd-party → SoT) is in scope as the **SpecSync** module; pushing *out* is Later.
- **Slack** connector (deliberately out — complexity not worth it for the hackathon).
- **Citation kinds beyond `DECISION` / `DOC`** (`COMMIT` / `SLACK` / `TICKET` / `AUDIT` / `TRANSCRIPT`).
- Velocity / project-pulse dashboard.
- Real auth/OAuth, multi-tenant isolation, and any security hardening.

## 6. What changed from `raw.md` (deltas to be aware of)

These are deliberate decisions made while turning the raw vision into a build spec. Where this section conflicts with `raw.md`, **this spec wins.**

1. **"Modules" is redefined.** In raw.md, all eight capabilities were "modules." Here, **Modules are pluggable AI *SDLC workflow steps*** (IntentDrift, Audit, ComplianceCheck, ResourceLocator) that produce findings → questions. The machinery they feed — **Open Questions** (routing), **Decision Capture** (Timeline), **Spec Maintenance** (the SoT lifecycle) — is **core platform**, not modules. See `02`, `03`.
2. **Code Consult (the chatbot) is cut.** A generic chat surface is unsellable next to Claude Code itself. The north-star "ask anything, trust the answer" clause is preserved by a cheap **"Ask the SoT"** affordance (palette/search) that answers **only** from SoT + Timeline with **cite-or-stay-silent** — built only if time allows, mockable otherwise.
3. **Knowledge Transfer is cut as a feature** and folded into **Source of Truth** (the SoT, read well, *is* the onboarding/knowledge artifact).
4. **The Source of Truth is a real git repo per project** (Chronicles-owned, separate from the ingested code repo). Heals are commits; diffs/history/"supersedes" come from git. Citations pin to section anchors. See `01 §4`, `02`.
5. **All AI runs through headless Claude Code**, and **Connectors are surfaced MCPs.** See `01 §3`, `§7`.
6. **Drift detection uses no RAG.** IntentDrift locates the relevant SoT file via filenames/grep/descriptions inside the Claude Code run. See `04`.
7. **Identity is seeded personas**, not real auth, for the hackathon. See `01 §6`.
8. **Trigger is a manual PR picker**, not webhooks. See `04`.
9. **Transcription and connector spec-sync are Modules, not bespoke subsystems.** raw.md treated meeting transcription (Epic 12) as a special pipeline. Here it's just the **Transcription** module (transcript → open-questions/verbal-decisions → the same loop). Likewise, raw.md's third SoT-update path (connectors pushing spec detail) becomes the **SpecSync** module — a **cornerstone**: routinely/manually fetch spec-relevant content from Confluence/Jira via MCP, reconcile against the SoT, and heal it (human-in-loop). Both reuse the `03` contract via `suggestedOwnerHint` and the "input varies, output doesn't" rule.

## 7. The non-negotiable trust contract (applies to every surface)

Carried over from raw.md §3 — these hold regardless of tier:

1. **Quiet by default.** An empty inbox reads as calm, not broken.
2. **Cite or stay silent.** No answer/spec line/claim without a source behind it.
3. **Every automated action leaves an attributable record** (who / when / why).
4. **The loop must close.** Acting produces real memory — a Timeline entry, and where a spec changed, a real SoT commit. A confirmation only ever claims **what actually happened** (a quick-dismiss that records nothing says so).
5. **Depth is one click away.** Any finding/drift opens to "under the hood" — populated from the **real Claude Code run** (steps, tools, reasoning, cost). See `01 §3.4`.
6. **Freshness is shown wherever truth is shown.**
