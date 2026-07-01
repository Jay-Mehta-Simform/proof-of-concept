# Chronicles

The institutional-memory and attention layer for the non-coding parts of the software delivery lifecycle. This glossary fixes the language for the **self-healing Source of Truth** — the project's MVP. Implementation details do not belong here; this is vocabulary only.

## Language

**Source of Truth (SoT)**:
The exhaustive **behaviour specification** of how each feature should behave under all possible scenarios — the intent a product owner hands a developer so it can be turned into a technical implementation. It is *not* vague user stories; it is the complete behavioural contract for a feature.
_Avoid_: spec (ambiguous), docs, requirements.

**Behaviour detail vs. technical detail**:
A SoT statement may be expressed as behaviour ("the user is logged out after 7 days") or in technical terms ("the client refresh token has a 7-day TTL after which it is invalidated"). Both are valid SoT content; the technical phrasing is **preferred** because it carries more detail. The line between the two is deliberately blurred.

**Authoring direction**:
The SoT is normally an **input to** development (authored by the product team, then implemented), **not** derived from code. Reverse-engineering the SoT from the code is the **exception**, used only when the original spec was never written down (e.g. passed verbally) or has decayed — never the status quo.
_Avoid_: "generated spec", "derived spec" (implies code-first, which is the exception).

**Drift**:
The condition where the SoT and reality disagree. Caused either by code diverging from the documented behaviour, or — more often — by the *intended* behaviour being changed through decisions scattered across Jira / Slack / meetings that never made it back into the SoT. Closing this gap is the core problem Chronicles solves.

**Self-healing**:
The loop where the system autonomously **detects** drift (via modules), **drafts** a proposed resolution, **routes** it as a question, and — once a human answers — **executes** the heal (or action item) plus the memory record. The SoT never changes without a human answer; autonomy covers everything except the decision itself (see [[ADR-0003]]).

## The loop

**Module**:
A plug-n-play detector that watches **one surface** and emits **questions** into the shared loop. Examples: IntentDrift (code), SpecMaintenance (connector docs like Jira/Confluence), TranscriptProcessing (meetings), Audit (rulesets), ComplianceCheck (rulesets like HIPAA). Users can add new modules; the set of sources is deliberately **not fixed**. A module uses the SoT as its baseline (so it can surface that *either* the SoT *or* the implementation is off), but its responsibility **ends at the question** — it never writes or composes the SoT change (see [[ADR-0007]], [[ADR-0008]]). A module is a **build-time package**: a manifest + an engine + optional UI components (see [[ADR-0009]]).
_Avoid_: integration, connector (a connector is the MCP a module uses; the module is the detector).

**Connector**:
A connected **Claude Code MCP server** (Atlassian Rovo, GitHub, Notion…) surfaced on the platform, plus its **scope**. Connections are **global** — they live at the platform's Claude **account** level, so every module run inherits them (no per-module binding, no per-run auth). A connector is a **build-time package minus the engine**: manifest (id, mcpServer, scopeSchema) + optional ScopePicker UI. Verified feasible: discovered via `claude mcp list`, invoked headless via `--allowedTools mcp__<server>__<tool>` (see [[ADR-0011]], [[docs/connectors.md]]).
_Avoid_: integration (we don't reimplement these — they're Claude Code MCPs).

**Scope**:
The "don't scan everything" guardrail. **Baked into the connector at connect time** (editable later) and **global** — one scope per connector, seen by all modules. Its *shape* is **per connector type** (Jira/Confluence = container+window; Notion/OneDrive = paths; Slack = a filter rule), normalizing to `ScopeDescriptor { targets[], window?, instruction? }`, which the engine consumes. Enforcement is **soft (instruction-level) now, hard (post-filter against targets) later**.

**Connector prerequisite**:
How a module declares the connectors it needs — a **nestable boolean expression over connector ids** (`allOf`/`anyOf`/`oneOf`), e.g. `anyOf['jira','confluence']`. Not a flat list, not a pre-baked category taxonomy. A run may sweep multiple connected surfaces, with a **per-run on/off toggle per surface** that doesn't mutate the connector.

**Code surface**:
Code/repo is a **built-in primary surface** (always present), read with native `Grep`/`Glob`/`Read` from a **maintained per-project clone** — *not* a connector. GitHub stays an **optional connector** for PR/issue metadata only. Accepted tradeoff: the clone persists customer code server-side; fallback is an ephemeral per-run shallow checkout (see [[ADR-0011]]).

**Host**:
What the core is, from a module's point of view: it stores, displays, routes, and ages questions, renders the module's own config/observability components, runs the module's engine, and — on a human answer — owns the SoT change. Modules bring domain logic; the host brings everything SoT-related and everything cross-module.

**Self-healing core**:
The source-agnostic machinery every module feeds: host a question → route it → on the answer, run the **SoT-maintainer** to decide and execute any SoT change, or file an action item → record the decision. Modules are swappable; the core is fixed (see [[ADR-0002]]).
_Avoid_: pipeline, engine.

**SoT-maintainer**:
The module-agnostic core step (a headless Claude run) that fires **on answer capture**. Given the question, the chosen answer, the module's optional hints, and the current SoT, it authoritatively decides whether the SoT changes and *what / where / how* — canonical placement, one-fact-one-home, cross-cutting factoring, supersession — then executes through the capture pipeline. It is the **only** thing that writes the SoT, for every module (see [[ADR-0008]]).

**Capture pipeline**:
The single write path to the SoT, used by **every** change — healed, authored, or baselined: normalize → commit (author = acting persona) → attributed Timeline entry (see [[ADR-0006]]). There is no side door.

**Authoring**:
A human proactively writing or editing a behaviour in the SoT, independent of any drift. A first-class path (the SoT is normally authored as input to development), and it flows through the same capture pipeline as a heal.

**Timeline entry**:
The attributed record of a decision (who / when / why), linked to the SoT commit it produced (if any) and the action item it filed (if any). The decision memory.

**Finding**:
The situation a module detects on its surface — the raw signal. A finding is never surfaced on its own; the module packages it **as a question** (with its assets) before it enters the loop. A finding concerns **one** thing (one question per finding; modules don't coordinate, see [[ADR-0004]]), but it does **not** have to name an SoT section — the core resolves any target at answer time (see [[ADR-0008]]).

**Module run**:
One manually-triggered execution of a module against a chosen target (a PR, a doc, a transcript). Runs are deliberate and scoped, never continuous (see [[ADR-0005]]). A run produces zero or more **questions**, is **stateless** (it surfaces only what is currently true, with no memory of prior runs), and is **recorded** (status, timing, model/effort/engine version, scope, count, cost, raw log) for observability (see [[ADR-0009]]).

**Manifest**:
A module's declaration to the host: identity (id, name, watched surface), its **config schema** + defaults, supported **triggers** (manual now; event/scheduled are future scope), and the **engine versions** it ships. The host needs nothing else to list, configure, and run it.

**Engine**:
A module's detection implementation — `run(ctx) → questions`, where `ctx` provides a read-only SoT clone path, the resolved config, the scoped input, and host services (persona directory, logger). A given engine **version** (e.g. IntentDrift v1 vs v2) is a distinct implementation, selected manually from config.

**Standard config vs module config**:
The host owns and generically renders a fixed set of **standard operational knobs** (`enabled`, AI **model**, **effort**, **engine version**, **trigger**) because the run machinery needs them. Everything **domain-specific** (prompts, which Jira project, surface credentials, rulesets) is declared by the module and rendered by the module's **own Settings component** (see [[ADR-0009]]).

**Ruleset**:
The body of rules a checking module applies — Audit's lenses (security, debt, perf), ComplianceCheck's standard (HIPAA, SOC2, …). It is **module-owned config**, **per-project customizable**, and is **not** derived from the SoT (the SoT's mentions of these areas are too vague to drive precise checks). Such modules use the SoT only as optional context; their authority is their own ruleset (see [[ADR-0010]]).

**Heal**:
The outcome where the SoT is updated to the answered intended behaviour — a git commit (author = the answering persona, message = the decision rationale) plus a Timeline entry linking the commit. Cross-cutting facts are healed once at their canonical home; citing feature docs are correct automatically.

**Action item**:
The outcome where work is needed but the SoT itself does not change — either the SoT was right and the implementation is wrong, or the finding (e.g. an Audit vulnerability or a ComplianceCheck violation) never concerned an SoT fact at all. A ticket is filed out (Jira via MCP); the SoT is left untouched; the Timeline entry links the ticket. Whether the code actually gets fixed is tracked in the ticket, outside the loop. An answer may produce both a heal **and** an action item.

**Accept-as-is vs Dismiss**:
**Accept-as-is** = a real decision that the current SoT stays despite the divergence → recorded as a Timeline entry, no commit. **Dismiss** = the finding was a false positive / not real drift → records **no decision** (a log note only). The two must not be conflated; one is memory, the other is noise removal.

**Divergence direction**:
Which side a finding turns out to be wrong on. **Spec-stale** → the SoT no longer reflects the true intended behaviour → heal the SoT. **Implementation-wrong** → the SoT is right and the code/artifact must change → raise a correction, leave the SoT untouched.

**Confirmed-truth invariant**:
The SoT artifact (the git docs) only ever contains **confirmed truth**. Pending drift is a workflow state that lives entirely in the platform feed/inbox — it never marks, alters, or gates the SoT doc. Reading or citing the SoT while drift is pending returns the current text with **no warning**; the SoT reads as authoritative until a heal is committed. (Keeps commits/diffs clean and the artifact unambiguous; accepted cost is a consumer can act on a fact during the open-question window.)

## The human touchpoint

**Question**:
The **universal unit** every module emits and the only thing a human sees in the inbox. It carries the module's framing plus **assets**: evidence, a rationale, optional **suggestions** (including a possible SoT change), an optional **target hint**, an owner hint, and a set of **answer options**. None of it is authoritative — the human's answer, not the question, triggers any SoT change (see [[ADR-0008]]).

**Suggestion (proposed change)**:
A module's optional, non-authoritative hint about how the SoT *might* change — proposed text, a likely target. It guides the human's reading and feeds the SoT-maintainer, but the maintainer decides the actual change. A module never determines the SoT edit.

**Answer option / Disposition**:
Each option is a **module-authored label** in domain language ("Yes, 24h is intended" / "No, that's a bug"). An option may carry an optional **disposition** tag from a small core-known set — `confirm-change`, `reject-change`, `not-relevant`, `needs-action` — as a hint. The SoT-maintainer reads the chosen label **plus** disposition **plus** the SoT to decide the operation; the disposition is a signal, **not** a hardcoded effect.

**Override**:
A free-text answer the human supplies when no option fits (e.g. "the value should be 12h, not 24h"). Like an option, it is an input the maintainer reasons over — not a direct SoT write.

**Question lifecycle**:
A question stays open until answered or dismissed (the drift is real until decided) — it is never auto-resolved (that would record a decision nobody made). It visibly **ages**, and past a threshold it **escalates** up the routing fallback chain. An old unanswered question is itself a signal the inbox surfaces.

**Routing**:
A module supplies an **owner hint**; the core matches it against the persona directory and applies a uniform fallback chain (change author → section owner → project owner), escalating as the question ages. The inbox also lets a human **reassign the owner manually** (see [[ADR-0009]]).

**Re-validation (no auto-close)**:
Healing one question does **not** touch other open questions. Questions carry no fixed section to couple on (the target is resolved only at answer time), so there is no eager re-validation. Obsolete findings disappear naturally: a module run is stateless and re-raises only what is currently true, so re-running stops surfacing what a heal already resolved (refines [[ADR-0004]], see [[ADR-0008]]).

**Supersede**:
A new decision that replaces a prior one for the same fact. The new Timeline entry links the one it supersedes, so the history reads as a chain rather than a contradiction.

## Structure

**Behaviour doc**:
The unit the SoT is organized by — one document per **feature/capability** (e.g. `authentication.md`), composed of heading-delimited sections. Drift and heals attach to a section.
_Avoid_: page, spec file.

**Canonical home**:
The single section where a given behavioural fact lives. The invariant: one fact, exactly one home — no fact is restated in two docs (see [[ADR-0001]]).

**Cross-cutting doc**:
A behaviour doc holding a fact that several features depend on (e.g. session/token rules). Feature docs **cite** it instead of copying the fact, so a single heal corrects every dependent feature.

**Intake (normalize)**:
The AI step every incoming spec passes through (user upload, Confluence import, reverse-engineered-from-code) that restructures it into the canonical feature-organized form and factors overlapping facts into cross-cutting sections. The raw input is preserved as provenance; the normalized version is what the healer maintains.

**Citation**:
A pin from one place (a feature doc, a Timeline entry, an answer) to a specific section anchor that holds the authoritative fact. Citations are how overlap is expressed without duplication.

**Baseline**:
The initial SoT committed at onboarding. When a prior spec exists it is normalized in; when none exists it is **reverse-engineered from code** and **accepted as initial confirmed truth** (a bootstrapping exception — onboarding must start somewhere, and code reflects real behaviour). An FYI digest flags what was inferred; the loop keeps it honest thereafter.
