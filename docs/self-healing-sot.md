# The Self-Healing Source of Truth — Behaviour Specification

> The MVP of Chronicles. This document specifies **behaviour** end-to-end (not implementation). Terms in **bold** are defined in [`/CONTEXT.md`](../CONTEXT.md); decisions are recorded in [`docs/adr/`](./adr/). Where this doc and the older `spec/` files disagree, **this doc wins** — it is the rethink.

---

## 1. What the SoT is

The **Source of Truth (SoT)** is the exhaustive **behaviour specification** of how each feature should behave under all scenarios — the intent a product owner hands a developer to implement. It may be written as behaviour ("user is logged out after 7 days") or in technical terms ("refresh-token TTL is 7 days"); both are valid, technical preferred. It is normally **authored as an input to** development, not derived from code; reverse-engineering from code is the **exception** (ADR-0001 context, [`/CONTEXT.md`](../CONTEXT.md)).

### Invariants (these never bend)

1. **One fact, one home** — no behavioural fact is stated in two places; overlap is expressed by **citation** to a **cross-cutting doc**, never by copying. *(ADR-0001)*
2. **Confirmed-truth** — the SoT artifact (git docs) only ever contains confirmed truth. Pending drift lives in the platform feed, never in the doc; reading/citing the SoT during pending drift returns the current text with no warning.
3. **One capture pipeline** — every SoT change (healed, authored, baselined) goes through: normalize → commit (author = acting persona) → attributed **Timeline entry**. No side door. *(ADR-0006)*
4. **No empty decisions** — the SoT never changes without a human answer; nothing is auto-resolved. *(ADR-0003)*

---

## 2. The three parts

- **Modules** — plug-n-play **detectors**, each watching one surface (IntentDrift→code, SpecMaintenance→Jira/Confluence, TranscriptProcessing→meetings, Audit→rulesets). Users can add more; the source set is open. A module uses the SoT as its baseline, so it can flag that *either* the SoT *or* the implementation is wrong. *(ADR-0002)*
- **The self-healing core** — source-agnostic machinery: finding → question → answer → heal/action → record. Fixed; knows nothing about where a finding came from.
- **Humans** — supply only the **decision**. Everything else (detect, draft, route, execute, record) is autonomous.

> "Autonomous maintenance" = the system detects, drafts, routes, and executes; the human only decides. The SoT never heals without a human answer.

---

## 3. End-to-end flows

### 3.1 Onboarding → baseline
1. Ingest the repo; read any existing spec (uploads, Confluence via MCP).
2. **Intake/normalize** all of it into the canonical feature-organized SoT (overlaps → cross-cutting + citations).
3. Where no spec exists, **reverse-engineer from code** and **accept it as initial confirmed truth** (bootstrapping exception). Emit an FYI digest ("inferred from code, review when you can") — informational, not gating.
4. Commit the **baseline**; seed personas from commit authors.

### 3.2 Direct authoring (the primary, proactive path)
A human writes/edits a behaviour with no drift involved → it flows through the **capture pipeline**: normalize → commit (author = the editor) → Timeline entry ("authored/clarified X, because…"). Identical treatment to a heal. *(ADR-0006)*

### 3.3 The self-healing loop (the hero)
```
 module run (manual, scoped target)
        │
        ▼
 FINDING  (one per affected canonical section)
   • SoT claim  • observed reality  • evidence/surface
   • proposed resolution (drafted)  • suggested owner
        │
        ▼
 QUESTION in the inbox  ──routed──▶  owner
   (propose-and-confirm: a concrete drafted answer,
    pre-selected + editable; never a blank page)
        │
        ▼
 ANSWER  (pick / confirm / override)
        │
   ┌────┴───────────────┬──────────────┬───────────────┐
   ▼                    ▼              ▼               ▼
 HEAL              ACTION ITEM       BOTH          ACCEPT-AS-IS
 (spec was stale)  (impl is wrong)                 (SoT stays,
 commit SoT +      file Jira (MCP),                 by decision)
 Timeline          SoT untouched,                   Timeline only,
                   Timeline                         no commit
        │
        ▼
 RE-VALIDATE every other open question on that section
 against the new SoT (auto-close if resolved; refresh
 baseline if still drifting). A later answer that changes
 the same fact SUPERSEDES the prior Timeline entry.
```
- **Dismiss** (false positive / not real drift) is the escape hatch: records **no decision**, a log note only. Distinct from accept-as-is. *(modules produce false positives by design — engine quality is not the point.)*
- A **heal** always edits the fact's **canonical home**, even when the finding surfaced via a citing feature doc.

### 3.4 Question shape — propose-and-confirm
Every question carries a concrete **proposed resolution** the module drafted, plus alternatives and a free-text **override**. Each answer option carries an **effect** (`heal` / `file-action-item` / `both` / `accept-as-is`). Yes/no is the 1-proposal case; open values are pre-filled + editable; an undocumented area is a proposed new section. Capture is blocked until an option is chosen or an override written. *(ADR-0003)*

### 3.5 Routing & escalation
The module emits a **suggested owner** from its evidence (PR author / Jira decider / transcript speaker). The loop routes there if it maps to a persona; else falls back to the **SoT section owner**, else the **project owner (PM)**. Any persona may answer (attribution = the answerer). A question never auto-resolves; it **ages** and, past a threshold, **escalates** up that same chain.

---

## 4. State, conflicts, and limbo

- **Pending drift** is invisible in the SoT doc and at consume time (stay-silent); it lives only in the feed.
- **Conflicts** on one section: one **question per finding** (modules don't coordinate); first answered wins; **eager re-validation** keeps the rest honest; later answers **supersede**. *(ADR-0004)*
- **Re-raising**: findings are **stateless** — a re-run raises everything fresh, no memory, no suppression. Acceptable because runs are **manual and scoped**; revisit if runs ever become continuous. *(ADR-0005)*

---

## 5. Out of scope (for the MVP)
Continuous/scheduled runs and resolution-suppression; consume-time drift warnings; inline pending-drift markers in the doc; auto-heal without a human; multi-tenant/auth. All noted in the relevant ADRs as revisit-points.
