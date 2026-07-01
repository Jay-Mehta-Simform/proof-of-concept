# Open gaps — core mechanics not yet grilled

A parking lot of core-mechanic / module-implementation questions that surfaced
after the SoT, Modules, and Connectors sections were grilled. Frontend is
deliberately excluded. Each gap carries a **triage verdict** (the hackathon-scope
call) so we know what still needs discussion vs. what we've consciously parked.

**To grill later: #4 and #5** (#5 is the most important). Everything else is
documented-and-parked for the reasons below.

| # | Gap | Verdict |
|---|-----|---------|
| 1 | Maintainer placement/retrieval at scale | 🟡 Park — weak impl is fine for the demo |
| 2 | SoT write concurrency / serialization | ⚪ Out of scope — production-only |
| 3 | Question dedup & aging across re-runs | ⚪ Out of scope — production-only |
| 4 | Connector scope × multi-project | 🔴 **Grill — needed beforehand** |
| 5 | Module engine I/O contract freeze | 🔴 **Grill — most important** |
| 6 | Run orchestration & governance | ⚪ Out of scope — production-only |
| 7 | Action-item lifecycle after filing | 🟢 Resolved — fire-and-forget by design |

---

## 1 · Maintainer placement / retrieval at scale 🟡 Park
How the SoT-maintainer finds the *canonical home*, enforces one-fact-one-home, and
addresses sections reliably across a **large** multi-doc SoT — using grep/glob/
filename only (no RAG). Section-anchor addressing is currently fragile (anchor
miss → append).

**Verdict:** A well-understood problem. A weak/naive implementation won't hurt the
hackathon demo (the demo SoT is small). Revisit only if we productionize.

## 2 · SoT write concurrency / serialization ⚪ Out of scope
The maintainer is the sole writer, but concurrent answers race on git commits.
Needs a lock/queue/serialization model.

**Verdict:** A real production blocker, **not** a hackathon concern — single-user
demo flow doesn't hit it.

## 3 · Question dedup & aging across re-runs ⚪ Out of scope
Stateless re-runs re-surface the same drift; identical open questions aren't
deduped/aged across runs (Timeline supersession exists, but not question-level
dedup across runs).

**Verdict:** Production polish; not a hackathon concern.

## 4 · Connector scope × multi-project 🔴 Grill (needed beforehand)
Connectors are **account-global with one scope** (ADR-0011), but scope is
effectively **per-project** — e.g. 3 projects map to 3 different Jira projects and
can't share a single global connector scope. The global-scope decision and the
multi-project model are in tension.

**Verdict:** Must resolve **before** building — it changes the connector/project
data model. Open question: is scope per-`(connector, project)` rather than global?
Is a per-project connector "binding" needed after all?

## 5 · Module engine I/O contract — frozen under the questions model 🔴 Grill (MOST IMPORTANT)
The module engine contract currently lives only in the demo's `core/types.ts`
(`ModuleQuestionDraft[]` etc.). The old strict findings-JSON contract was
superseded by the questions model (ADR-0007/0008) and hasn't been re-frozen at the
spec level.

**Verdict:** **Most important.** This is what **unblocks parallel module builds**
(one module per person). Needs a frozen spec covering:
- the engine entrypoint (`run(ctx) → ModuleQuestionDraft[]`),
- exactly what `ctx` provides (SoT read access, scope, connector handles, config),
- the question/option/suggestion/ownerHint output shape,
- the manifest + UI-component surface (ties to ADR-0009).

## 6 · Run orchestration & governance ⚪ Out of scope
Scheduling/event triggers, job queueing, concurrency caps, and cost/rate-limit
governance across many Claude+MCP runs. Today: manual triggers + per-run cost
logging only.

**Verdict:** Production concern; not a hackathon concern.

## 7 · Action-item lifecycle after filing 🟢 Resolved
Once an action item / ticket is created (e.g. via the Jira MCP), the process
**ends there** — fire-and-forget. Re-validation/auto-close was already dropped
(ADR-0004), and stateless re-runs handle obsolescence.

**Verdict:** Intended behavior, not a shortcut. No further work.
