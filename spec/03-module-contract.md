# Chronicles — 03 · The Module Contract  ⚠️ CRITICAL PATH

> **Build and freeze this FIRST.** Until this interface exists and is stable, the four module owners are blocked. Once frozen, each owner builds their module **in isolation against a fixture** (§7) — no dependency on the rest of the platform.
>
> A Module owns exactly one job: **run, and emit findings.** Everything after a finding — turning it into a question, routing it, capturing the decision, healing the SoT, filing a ticket — is **shared platform machinery** the module never touches. This is what makes "one person per module" work, and why module engine quality is not the point (`00 §2`).

---

## 1. The lifecycle a module plugs into

```
 trigger ──► [MODULE: Claude Code run] ──► findings[]   ◄── the module's ONLY responsibility
                                              │
   ┌──────────────────────────────────────────┘   everything below = shared platform
   ▼
 findings ─► Items + Questions ─► route to owner ─► human answers ─► capture pipeline
                                                                      ├─ TimelineEntry
                                                                      ├─ SoT heal (git commit)   } per the answer
                                                                      └─ ActionItem (Jira)        }
```

A module is a **pure function of its inputs to a `findings[]` array.** It does not write to Postgres, does not commit git, does not call Jira. The platform does all of that from the findings.

## 2. Module definition (what an owner registers)

Each module is registered in the catalogue (`02 §9`) with:

```ts
interface ModuleDefinition {
  key: 'intentdrift' | 'audit' | 'compliance' | 'resource'  // extend freely
  name: string
  description: string                 // one line, shown on the tile
  requiredConnectors: string[]        // MCP keys passed via --mcp-config (e.g. ['github'])
  tools: string[]                     // Claude Code --tools allow-list (e.g. ['Read','Grep','Bash','Glob'])
  defaultModel: string                // the swappable 'engine' (--model)
  prompts: PromptDef[]                // ≥1 editable system prompt (IntentDrift has 2: reverse-spec + comparison)
  tuningSchema?: JSONSchema           // drift sensitivity / audit rulesets / etc. — rendered in Configure
}
```

The **prompts** and **tuning** are exactly what the Modules → Configure surface edits (`05`). Editing a prompt changes the `--append-system-prompt` of the next run. Swapping the engine changes `--model`. Nothing downstream changes.

## 3. The findings schema  ← THE FROZEN CONTRACT

A module run MUST return JSON matching this shape (validated by the worker; invalid → one retry → `failed`, never fabricated). This is the single artifact every owner codes to.

```ts
interface ModuleRunOutput {
  summary: string                     // one line for the run row
  findings: Finding[]                 // may be empty (an honest "nothing found")
}

interface Finding {
  kind: string                        // module-specific tag, e.g. 'contradiction' | 'undocumented'
                                      //   | 'owasp:a01' | 'license-risk' | 'dependency-suggestion'
  severity: 'info' | 'low' | 'med' | 'high'
  title: string                       // headline for the Item card
  statedSpec?: string                 // the SoT claim implicated (drift/compliance) — the "stated" side
  actualCode?: string                 // the code evidence (PR diff hunk, file excerpt) — the "actual" side
  locationRefs: {                     // where this lives, for display + healing
    documentPath?: string             //   SoT file (e.g. 'auth/tokens.md')
    sectionAnchor?: string            //   heading slug a heal/citation pins to
    codePaths?: string[]              //   code files
    lineRange?: [number, number]
  }
  suggestedQuestion: string           // the plain-language question to route to a human
  suggestedOptions: AnswerOptionSpec[]// the forks/dispositions the human picks from
  suggestedOwnerHint?: string         // email/name of the inferred owner, for inputs with no PR author
                                      //   (Transcription: "who spoke to it"; SpecSync: doc author) — see §5
  evidence?: string[]                 // refs the under-the-hood "raw findings" tab shows
}

interface AnswerOptionSpec {
  label: string                       // e.g. 'Deliberate — heal the spec' / 'Bug — file a fix'
  effect: Effect                      // what capturing it does (platform interprets this)
}

type Effect =
  | { type: 'heal-spec'; documentPath: string; sectionAnchor: string; newContent: string }
  | { type: 'file-action-item'; titleHint: string }
  | { type: 'accept-risk' }           // requires a written reason at capture time
  | { type: 'approve' } | { type: 'request-changes' } | { type: 'reject' }
  | { type: 'adopt' } | { type: 'dismiss-fyi' }
  | { type: 'insert-spec'; documentPath: string; sectionAnchor: string; newContent: string }
```

**Notes for owners:**
- You produce `suggestedQuestion` + `suggestedOptions`. The platform renders them; it does not invent dispositions.
- For a `heal-spec` / `insert-spec` effect, **you provide the proposed `newContent`** (the healed section markdown). The platform shows it as a diff and only commits on human confirm.
- `statedSpec` / `actualCode` populate the side-by-side panel (`05 §drift`). Provide both whenever you can.
- An empty `findings[]` is a valid, honest result — the run still logs to Observability.

## 4. From findings to questions (platform, not module)

For each `Finding`:
1. Create an **Item** (`02 §5`): `type` from the module, `tier` from `severity` (`high` → `blocking`; `med/low` → `needs-you`; `info` → `fyi`), `module` set, `findingId` linked.
2. Create a **Question** (`02 §6`) from `suggestedQuestion`, with `AnswerOption`s from `suggestedOptions`.
3. **Route** (set `ownerPersonaId`) — see §5.

## 5. Routing (platform)

Resolved in order:
1. **`suggestedOwnerHint` present →** map it to a persona by email/name (Transcription's "who spoke to it", SpecSync's doc author). Used by modules with no PR.
2. **Drift / PR-scoped findings → the PR author** (mapped to a persona by email/login). The primary path for IntentDrift.
3. **Otherwise → the git-blame owner** of the implicated `codePaths` (the ownership map built at index time).
4. **No confident owner →** the project's PM persona, flagged for manual reassign.

**Reassign** is available on every Item.

> **Module input varies; output does not.** A module's trigger/input may be a **PR diff** (IntentDrift), the **whole repo** (Audit/Compliance/Resource), an **uploaded transcript** (Transcription), or a **connector fetch** (SpecSync). The module reads whatever it needs via its `tools`/connectors, but it always returns the same `ModuleRunOutput` (§3). This is exactly why a brand-new input source costs ~one module, not a platform change.

## 6. Capture (platform — the one pipeline)

When the owner answers (web or mobile), the chosen `AnswerOptionSpec.effect` drives the **capture pipeline** (`02 §13`):

| Effect | What capture does |
|--------|-------------------|
| `heal-spec` / `insert-spec` | show diff → on confirm, commit the SoT file → TimelineEntry with `commitSha` |
| `file-action-item` | file Jira ticket via MCP → TimelineEntry with `actionItemId` → reflect `CHRON-xxx` on Item |
| `accept-risk` | require written reason → TimelineEntry (no commit/ticket) |
| `approve` / `request-changes` / `reject` | TimelineEntry recording the outcome (+ reason for the latter two) |
| `adopt` / `dismiss-fyi` | TimelineEntry only if a real choice was made; FYI dismiss may record nothing |

Every capture writes an **attributed** TimelineEntry and ends with an **honest** confirmation listing only what happened. The module is not involved.

## 7. The fixture — how an owner works in isolation

The core team ships, alongside the frozen contract, a **fixture harness** so a module owner needs nothing else running:

```
fixtures/<module>/
  sot/              # a sample Source-of-Truth git repo (checked-in snapshot)
  pr-diff.txt       # a sample PR diff (or repo state) to run against
  expected.json     # a hand-written ModuleRunOutput to assert against
run-module.ts       # spawns the module's Claude Code run on the fixture, prints + validates JSON
```

An owner's loop: edit prompt/tools/tuning → `run-module.ts` → compare to `expected.json`. **No DB, no web app, no API needed.** When the contract says their JSON is valid, their module is "done enough" — depth beyond that is their call (V1 engines are just prompts).

## 8. Definition of done for a module
1. Registers a valid `ModuleDefinition` (§2).
2. Its Claude Code run, given the fixture inputs + connectors, returns **schema-valid** `ModuleRunOutput` (§3) — including an honest empty result when nothing is found.
3. `severity`, `suggestedQuestion`, and `suggestedOptions` are populated well enough that the resulting Item reads sensibly and its options drive a real capture effect.
4. It logs a `ModuleRun` row with real cost/turns/latency (automatic via the run harness).

Anything past this — better prompts, sharper findings, more tuning — is polish, not contract.

## 9. What the core team must freeze before module work starts
- The **`Finding` / `ModuleRunOutput` / `Effect` types** (§3) — versioned; changes after freeze require a team heads-up.
- The **run harness** (`buildArgs` + spawn + JSON parse/validate/retry).
- The **fixture harness** (§7).
- The **findings→Items→Questions→routing→capture** machinery (§4–6) — at least against one module (IntentDrift) so the loop is provably closed before others build.
