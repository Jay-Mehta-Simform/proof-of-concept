# Modules — behaviour spec

How detectors plug into Chronicles. This consolidates the decisions in
[[ADR-0007]]–[[ADR-0010]] (and builds on the self-healing core in
[`self-healing-sot.md`](./self-healing-sot.md)). Behaviour only — no implementation.

## What a module is

A **module** is a plug-n-play detector that watches **one surface** and emits
**questions** into the shared loop. The set of surfaces is deliberately open —
users add modules. A module is a **build-time, first-party package**: a
**manifest** + an **engine** + optional **UI components**. The core is its
**host**.

## Invariants (what a module may and may not do)

1. **A module only emits questions.** Its job ends at producing a question plus
   assets (evidence, rationale, an optional *suggested* SoT change, an optional
   target hint, an owner hint, answer options). It never writes or composes the
   SoT change.
2. **Modules propose; the core disposes.** The human's **answer** — not the
   module — triggers any SoT change. On answer capture the module-agnostic core
   **SoT-maintainer** decides what/where/how and executes it through the one
   capture pipeline. The module's suggestion is only an input (ADR-0008).
3. **Modules are ignorant of SoT structure.** No knowledge of canonical homes,
   one-fact-one-home, cross-cutting factoring, or anchors. A module speaks in
   plain domain terms; the core owns placement.
4. **Runs are manual, scoped, stateless.** A run targets a chosen scope, has no
   memory of prior runs, and re-raises only what is currently true. No
   auto-close — obsolete findings simply stop appearing on re-run (ADR-0005,
   ADR-0008).
5. **One question per finding.** Modules don't coordinate (ADR-0004).

## The contract

**Manifest** — identity (id, name, surface, description), the declared **config
schema** + defaults, supported **triggers** (manual now; event/scheduled
future), and the **engine versions** shipped.

**Engine** — `run(ctx) → questions`. `ctx` provides:
- a **read-only SoT clone path** (grep/read it if used as baseline),
- the **resolved config** (standard knobs + module-specific),
- the **scoped input** for this run,
- **host services** (persona directory for the owner hint, logger).

A specific engine **version** (e.g. IntentDrift v1 vs v2) is a distinct
implementation, swapped **manually** from config.

**UI components** (optional) — the module's own React components the host mounts
in slots: a **Settings** panel (its domain-specific config, including any
ruleset) and a run-detail / observability view.

**Config split** — the host renders standard operational knobs (`enabled`,
model, effort, engine version, trigger); the module renders everything
domain-specific via its own Settings component. **Rulesets** (Audit lenses,
ComplianceCheck standards) live here, **per-project customizable** (ADR-0010).

## Question → answer → outcome

1. A run emits zero or more **questions**. Each carries module-authored answer
   options in domain language; an option may carry an optional **disposition**
   tag (`confirm-change` / `reject-change` / `not-relevant` / `needs-action`).
2. The question is **routed** from the module's owner hint via the core's
   persona directory + fallback chain (change author → section owner → project
   owner); it **ages** and **escalates**, and can be **reassigned** manually.
3. The human answers. The **SoT-maintainer** reads the question + chosen answer
   + disposition + module hints + current SoT and decides the operation:
   **heal** (existing fact changed), **add** (net-new fact → new canonical
   home), **remove**, **action item** (work needed, SoT untouched), **none**, or
   a combination.
4. The chosen operation runs through the capture pipeline (commit-as-persona +
   attributed Timeline entry); action items are filed out (Jira via MCP).

## Connectors

External surfaces are reached through **connectors = Claude Code MCP servers**
(GitHub, Jira, Confluence, meeting tools) invoked inside the engine's headless
run. Connections are global (account-level), carry a per-type **scope**, and
modules declare them as prerequisites (a boolean expr over connector ids).
Code/repo is a built-in surface backed by a maintained per-project clone — not a
connector. Full spec: [`/docs/connectors.md`](connectors.md) ·
[ADR-0011](adr/0011-connectors-are-mcp-servers.md).

## Observability

Each run is recorded: status, start/end + duration, model/effort/engine version
used, scope, question count, cost, raw engine log — surfaced as per-module run
history. A loose requirement (may be static if needed). **Analytics over time**
is future scope.

## The module catalog

| Module | Surface | Scope (run input) | Connector | Uses SoT? | Typical outcomes |
|---|---|---|---|---|---|
| **IntentDrift** | Code change | one PR / diff | GitHub | Yes (baseline) | heal *or* action-item |
| **Audit** | Code (a domain/area) | a path/module + lenses | repo | Optional context | mostly action-item; sometimes drift |
| **SpecMaintenance** | External docs/decisions | connector + selector (project/space/channel + window) | Jira / Confluence / Slack | Yes | add *or* heal |
| **ComplianceCheck** | Code + a standard | a domain + which standard | repo + policy source | Optional context | mostly action-item; sometimes add/heal |
| **TranscriptionProcessing** | Meeting transcripts | one transcript / meeting | meeting MCP or upload | Yes | add *or* heal |

### IntentDrift
Reverse-specs a code change and compares it against the relevant SoT behaviour,
classifying spec-stale (→ heal) vs implementation-wrong (→ action item). The
demo's reference module.
- *Example:* "PR #142 sets the refresh-token TTL to 24h; the SoT says 15
  minutes. Is 24h intended?" → "Yes, 24h is intended" `confirm-change` /
  "No, that's a bug" `reject-change` / "Out of scope" `not-relevant`.

### Audit
Scans implementation for vulnerabilities / tech debt / smells across
user-tunable **lenses**. Runs on code alone; reads the SoT only opportunistically
to ask "is this intended?", which can occasionally surface a real drift. Mostly
action items.

### SpecMaintenance
Scans external decision surfaces for both **additions** (decisions with no SoT
home) and **drift** (decisions that contradict the SoT). The core decides add vs
heal at answer time.
- *Example:* "CHRON-204 (Jira) records revoking tokens on password change — the
  SoT has no rule for this. Add it?" → "Yes, add it" `confirm-change` / "Already
  covered" `not-relevant` / "Discuss first" `needs-action`.

### ComplianceCheck
Checks code (and documented behaviour) against a **per-project customizable
ruleset** for a standard (HIPAA, SOC2, GDPR…). The ruleset is module config, not
SoT-derived (ADR-0010). Mostly action items; occasionally proposes the SoT
should state a missing compliance behaviour.
- *Example:* "`logSession()` writes the raw email to logs; HIPAA §164.312
  requires PHI not be logged in plaintext. Flag it?" → "File a fix"
  `needs-action` / "Add a logging rule to the SoT too" `confirm-change` / "Not
  PHI" `not-relevant`.

### TranscriptionProcessing
Extracts decisions and behaviour signals from meeting transcripts; like
SpecMaintenance, surfaces additions or drift.

### Candidate future modules
APIContractDrift (OpenAPI/GraphQL/Postman vs SoT), TestIntent (test suite as an
encoded spec), ConfigDrift (feature flags / env config that change behaviour),
IncidentRetro (postmortems implying behaviour changes), SupportSignals (support
tickets revealing behaviour expectations).

## Out of scope (for now)

- **Runtime / community-installed plugins** (dynamic loading, sandboxing,
  isolated engine execution, permissions model) — deliberate future redesign
  (ADR-0007).
- **Event / scheduled triggers** — declared in the manifest, not wired (ADR-0009).
- **Cross-run analytics.**
