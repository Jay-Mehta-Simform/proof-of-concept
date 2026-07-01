# Chronicles — 02 · Domain Model

> The entities, their fields, relationships, and lifecycles. Postgres tables (via Drizzle) unless marked **(git)** or **(disk)**. This is the shared vocabulary; `03-module-contract.md` builds the module interface on top of it.

Field types are indicative (hackathon-pragmatic), not a final schema. IDs are uuids unless noted. Timestamps are `timestamptz`.

---

## 1. Entity map

```
Project ──< Persona
   │  └──< SoTRepo (git, 1:1) ──< SoTDocument (git files) ──< Section (anchor)
   │  └──< CodeClone (disk, 1:1)
   │  └──< ModuleInstance ──< ModuleRun ──< Job
   │  └──< Item ──< Question ──< AnswerOption
   │             └─ Finding (the raw report row an Item came from)
   │  └──< TimelineEntry ──> (commitSha? ActionItem?)
   │  └──< ConnectorBinding
Connector (global) ──< ConnectorBinding
```

## 2. Project
A codebase under Chronicles' memory.

| Field | Type | Notes |
|------|------|------|
| `id` | uuid | |
| `name` | text | |
| `repoUrl` | text | the linked GitHub repo |
| `codeClonePath` | text **(disk)** | where the read-only clone lives |
| `sotRepoPath` | text **(disk/git)** | the Chronicles-owned SoT git repo |
| `status` | enum | `indexing` / `ready` / `failed` |
| `healthCue` | derived | `healthy` / drift-count / audit-status — computed from open Items |
| `createdAt` | ts | |

**`All projects`** is a virtual project: feed/Timeline merge across projects; chat ("Ask the SoT") grounds in the active project's SoT.

## 3. Persona
A seeded team member (no auth — see `01 §6`).

| Field | Type | Notes |
|------|------|------|
| `id` | uuid | |
| `projectId` | fk | seeded per project from commit authors |
| `name`, `email`, `avatarUrl` | text | `email`/login used to map a PR author → persona |
| `rolePreset` | enum | `DEV` / `TL` / `PM` / `PT` / `QA` — tunes what surfaces |
| `pin` | text | mobile login |

## 4. Source of Truth — SoTRepo / SoTDocument / Section  **(git)**
The SoT is a git repo of markdown files, not DB rows (`01 §4`).

- **SoTRepo** — 1:1 with Project; a real git repo on disk. History/diffs come from `git`.
- **SoTDocument** — a markdown file in that repo (e.g. `auth/tokens.md`). A document = ordered **Sections**.
- **Section** — a heading-delimited block. The **anchor** (heading slug) is the unit a citation pins to, the unit a heal targets, and what gets a "just updated" marker. Sections are not separate DB rows; they're addressed by `(documentPath, anchor)`.
- **Commit** — every change is a commit: `author = deciding persona`, `message = rationale`, linked from the `TimelineEntry` by **SHA**.

> A DB **mirror** of document paths + section anchors may be maintained for fast listing/search, but git is authoritative for content and history.

## 5. Item
A single unit of attention in the feed. **Every Item is produced by a Module's Finding** and routed.

| Field | Type | Notes |
|------|------|------|
| `id` | uuid | |
| `projectId` | fk | |
| `type` | enum | `drift` / `audit` / `compliance` / `resource` / `open-question` / `spec-sync` / `decision-signoff` / `spec-update` — **extensible per module** |
| `module` | enum | which Module produced it (`02 §9`) |
| `tier` | enum | `blocking` / `needs-you` / `fyi` |
| `ownerPersonaId` | fk | routing target (`04`, `05`) |
| `headline` | text | |
| `metadata` | json | repo, PR ref, file/section refs, age |
| `findingId` | fk | the Finding this Item materialises (`§7`) |
| `state` | enum | `open` / `resolved` / `dismissed` |
| `disposition` | json | the resolution actually taken (`05 §dispositions`) |
| `createdAt`, `resolvedAt` | ts | |

**Tiers** (urgency): `blocking` interrupts & sits on top; `needs-you` is in-feed; `fyi` rolls into the digest. **`blocking` always surfaces regardless of role preset or mute.**

**Scope** is a *view* over Items, not a field: `mine` (owner = me), `team`, `everything`.

## 6. Question / AnswerOption
The thing a human actually answers. A Finding that needs a human becomes a Question (`03 §4`).

- **Question** — `id`, `itemId`, `prompt` (plain-language), `kind` (`fork` | `disposition` | `freetext`), `state` (`open`/`answered`).
- **AnswerOption** — `id`, `questionId`, `label`, `effect` (what capturing this option does — heal / file-ticket / accept-risk / approve / reject …). The user may also write a free-text answer. **Capture is blocked until an option is chosen or text is written** (never record an empty decision).

## 7. Finding
The raw report row a Module emits (`03 §3`). Persisted so "Raw findings" under-the-hood is real and so Items trace to their origin.

| Field | Type | Notes |
|------|------|------|
| `id` | uuid | |
| `moduleRunId` | fk | which run produced it |
| `kind` | text | module-specific (e.g. `contradiction`, `undocumented`, `owasp:a01`) |
| `severity` | enum | `info` / `low` / `med` / `high` |
| `statedSpec` | text | the SoT claim (for drift: the contradicted section) |
| `actualCode` | text | the code evidence (e.g. the PR diff hunk) |
| `locationRefs` | json | file paths, section anchors, line ranges |
| `suggestedQuestion` | text | the plain-language question the platform will route |
| `suggestedOptions` | json | proposed answer forks/dispositions |
| `suggestedOwnerHint` | text? | inferred owner for inputs with no PR author (Transcription/SpecSync) — `03 §5` |

## 8. TimelineEntry — the decision memory (canonical)
The DB record of **every** decision, of every type. **This is the source of truth for "who/why," not git** (`00 §6.4`).

| Field | Type | Notes |
|------|------|------|
| `id` | uuid | |
| `projectId` | fk | |
| `personaId` | fk | who decided (attribution) |
| `decidedAt` | ts | when |
| `summary` | text | the decision in one declarative sentence |
| `why` | text | written for a stranger six months later |
| `alternativesRejected` | json | the roads not taken + why |
| `supersedesEntryId` | fk? | prior entry this replaces |
| `sourceItemId` | fk? | the Item this resolved |
| `commitSha` | text? | **set iff a spec changed** → renders the git diff |
| `actionItemId` | fk? | **set iff code must change** → the filed ticket |
| `freshness` | derived | current / stale |

**Outcome shapes** (`04`, `05`):
- *Spec was stale* → `commitSha` set, `actionItemId` null.
- *Spec was right, code is wrong* → `actionItemId` set, `commitSha` null.
- *Risk accepted / sign-off / rejection* → both null; the record itself is the memory.
- *Quick-dismiss* → **no TimelineEntry at all** (records nothing, and the confirmation says so).

## 9. Module — ModuleInstance / ModuleRun
See `03` for the full contract; the data shape:

- **Module** (catalogue) — `key` (`intentdrift`/`audit`/`compliance`/`resource`/`transcription`/`specsync`), `name`, `description`, `requiredConnectors` (json), `tools` (allow-list), `defaultPrompts`, `tuningSchema` (e.g. drift sensitivity, audit rulesets, sync cadence).
- **ModuleInstance** (per project) — `subscribed` (bool — **a real feed filter**), `engineModel` (the swappable engine), `prompts` (edited, with dirty-state), `tuning` (current values).
- **ModuleRun** — `id`, `moduleInstanceId`, `jobId`, `target` (e.g. PR ref), `startedAt`, `finishedAt`, `latencyMs`, `costUsd`, `numTurns`, `sessionId`, `result` (`done`/`failed`), `findingsCount`. Feeds Observability + "under the hood" with **real** data.

## 10. Job
Generic background unit (`01 §3.3`).

| Field | Type | Notes |
|------|------|------|
| `id` | uuid | polled by clients |
| `kind` | enum | `index` / `module-run` / `heal-commit` / `file-action-item` |
| `state` | enum | `queued` / `running` / `done` / `failed` |
| `phase` | text | human label for progress (e.g. "Reverse-speccing") |
| `progress` | int | 0–100 |
| `refId` | uuid | the entity it produces (ModuleRun, Project, …) |
| `error` | text? | honest failure message |

## 11. Connector / ConnectorBinding
`01 §7`. **Connector** (global) — `key`, `name`, `direction` (`source`/`two-way`), `mcpAvailable` (bool), `comingSoon` (bool). **ConnectorBinding** (per project) — which connectors are enabled as grounding/routing for that project (e.g. Jira routing on/off, item-type→issue-type map).

## 12. ActionItem
A ticket filed out (Jira via MCP). `id`, `itemId`, `externalKey` (`CHRON-xxx`), `url`, `system` (`jira`), `createdAt`. The `externalKey` is reflected on the source Item ("linked to CHRON-xxx").

---

## 13. The capture pipeline (the one path that writes memory)
Every disposition that records a decision flows through **one** primitive (this is the fix for the prototype's #1 bug — see `00 §6.4`):

1. Write an attributed **TimelineEntry** (`§8`).
2. **If** a spec changed → commit the SoT file(s) (`§4`) and set `commitSha`.
3. **If** code must change → file an **ActionItem** via Jira MCP and set `actionItemId`.
4. Mark the **Item** `resolved` with its `disposition`; update derived `healthCue`/freshness.
5. Refresh what **"Ask the SoT"** can ground in (it reads SoT + Timeline live, so no extra step beyond the commit/entry).

The completion confirmation lists **only** what actually happened. Quick-dismiss skips all of the above and says "removed · nothing recorded."
