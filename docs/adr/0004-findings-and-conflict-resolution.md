# One question per finding, with eager re-validation on heal

> **Refined by [[ADR-0008]].** The one-question-per-finding and supersession parts stand. The **eager re-validation / auto-close** part does **not**: it assumed each question carried a fixed section target, but under the module-proposes/core-disposes model a question's SoT target is resolved only at answer time. The current rule is **no auto-close** — open questions persist until individually answered or dismissed, and stateless re-runs stop surfacing obsolete findings. The sections below are kept for the historical reasoning.

Each module finding becomes its **own** question — multiple questions may target the same SoT section at once, and modules never coordinate with each other (consistent with the module-agnostic core). To prevent answering against stale data, the loop **eagerly re-validates** the moment any section heals.

**Why one-per-finding rather than merge-per-section:** modules run independently and shouldn't need to know what other modules found; merging would couple them. Independent findings keep each module simple and the core's contract narrow.

**Re-validation on heal:** when a question heals a section, every *other* open question touching that section is immediately re-checked against the new SoT by re-running its producing module's check:
- If the drift no longer holds (now consistent), the question **auto-closes** as "resolved by the heal." This is *not* an invented decision — it records that the condition which raised the question is gone (a log note, no Timeline decision entry).
- If it still holds, its baseline/evidence is **refreshed** (e.g. "current: 24h") and it stays open.

**Supersession:** a later answer that changes a fact a prior answer already decided **supersedes** the earlier Timeline entry (linked via `supersedesEntryId`), so the decision history is a chain, not a contradiction.

**Rejected:** merging findings into one question per section (couples modules); module-priority suppression (silently drops evidence the human should adjudicate); leaving other questions untouched (the stale-baseline bug — a human could heal to a value chosen against an out-of-date "current" reading).
