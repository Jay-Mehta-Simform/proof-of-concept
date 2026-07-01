# Chronicles — 04 · Modules

> The module roster. Every module conforms to `03-module-contract.md`: it runs as a headless Claude Code job, reads what it needs (PR diff / repo / transcript / connector), and returns schema-valid `ModuleRunOutput`. **Everything downstream (questions → routing → capture) is shared platform machinery — not in this file.**
>
> **One owner per module. Even priority. Judged on the flow working, not on findings being correct.** V1 engines are "just prompts." The fixture harness (`03 §7`) lets each owner build in isolation.

| Module | Tier | Input | Produces (finding `kind`) | Required connectors |
|--------|------|-------|---------------------------|---------------------|
| **IntentDrift** | **P0** | a chosen PR diff | `contradiction`, `undocumented` | GitHub |
| **Audit** | P1 | whole repo | `owasp:*`, `secret`, `dependency-cve` | GitHub |
| **ComplianceCheck** | P1 | whole repo + SoT | `compliance-gap` | GitHub (+ ruleset) |
| **ResourceLocator** | P1 | SoT (+ repo) | `dependency-suggestion` | — |
| **Transcription** | P1 | uploaded transcript / meeting MCP | `open-question`, `verbal-decision` | (transcript source) |
| **SpecSync** | P1 | Confluence/Jira (scoped) + SoT | `external-divergence`, `external-new` | Confluence, Jira |

---

## 1. IntentDrift  (P0 — the hero)

**Purpose.** Catch contradictions between a PR's code and the documented SoT, and route them as the "deliberate or bug?" question.

**Trigger / input.** A **PR picker** (open/merged PRs, listed via the GitHub connector) + a **Run** button. No webhooks. Input = the files changed in the selected PR. A manual **"Scan latest commits"** fallback exists for demo safety.

**Engine (two prompts — both editable in Configure):**
1. **Reverse-spec prompt** — reads the PR's changed files and writes a reverse-spec of what the code *now* does.
2. **Comparison prompt** — locates the relevant SoT file(s) **by filename / `grep` / section descriptions inside the Claude Code run (no RAG)**, diffs the reverse-spec against them, and emits findings.

**Tuning.** A **drift-sensitivity** control: Conservative (only hard contradictions) → Balanced → Aggressive (also flag ambiguous intent), with a live description of the current setting.

**Findings.**
- `contradiction`: `statedSpec` = the SoT section claim; `actualCode` = the PR diff hunk; `locationRefs` point at the SoT `documentPath`+`sectionAnchor` and the code paths.
  - `suggestedOptions`: **Deliberate → heal the spec** (`heal-spec` with proposed `newContent`) / **Bug → file a fix** (`file-action-item`). A free-text answer is always allowed.
- `undocumented`: code introduces behaviour the SoT doesn't mention → `suggestedOptions`: **Document it** (`insert-spec`) / **Dismiss** (`dismiss-fyi`).

**Routing.** PR author → persona (`03 §5`). **Severity → tier:** a `contradiction` is typically `high` → **blocking**.

**This is the reference implementation the core team builds first** to prove the loop closes before other modules start.

## 2. Audit  (P1)

**Purpose.** Security/quality findings with real dispositions — a high-severity finding can never be silently dismissed.

**Trigger / input.** "Run audit" over the whole repo (background job).

**Engine.** A single editable system prompt. The Claude Code run may use `Bash` to invoke scanners if present (e.g. `semgrep`), but a **Claude-only** pass is the baseline — accuracy is explicitly not the bar.

**Tuning.** **Rulesets** toggled on/off: OWASP Top 10, PCI-DSS, Secret scanning, Dependency CVEs — scoping the scan to what matters.

**Findings.** `kind` = `owasp:a01` etc.; `severity` per finding; `actualCode` = the offending excerpt.
- `suggestedOptions`: **File a fix** (`file-action-item`) / **Mark fixed** (records to Timeline) / **Accept as known risk** (`accept-risk` — requires a written reason) / **Route to owner**.

**Under the hood.** Audit findings open the full inspector (Steps / Agents & prompts / Tools / Raw findings / Reasoning) from the **real** Claude Code run (`01 §3.4`).

## 3. ComplianceCheck  (P1)

**Purpose.** Check the implementation/SoT against a chosen compliance ruleset and raise gaps.

**Trigger / input.** "Run" over the repo + SoT. **Tuning** = which compliance standard(s) to check.

**Findings.** `kind` = `compliance-gap`; `statedSpec`/`actualCode` show the requirement vs the gap.
- `suggestedOptions`: **File a remediation** (`file-action-item`) / **Document an exception** (`accept-risk` with reason) / **Heal the SoT** if the gap is a doc gap (`insert-spec`).

## 4. ResourceLocator  (P1)

**Purpose.** Suggest a package/service that fits the spec. FYI-tier; nothing changes automatically.

**Trigger / input.** "Run" over the SoT (+ repo for context).

**Findings.** `kind` = `dependency-suggestion`; `severity` = `info` → **fyi**.
- `suggestedOptions`: **Adopt** (`adopt` — records an FYI Timeline note) / **Dismiss** (`dismiss-fyi`). FYI items are reachable via the digest (`05`).

## 5. Transcription  (P1)

**Purpose.** Pull the spoken "why" into the same machinery — questions raised and decisions reached on a call shouldn't die when the call ends.

**Trigger / input.** A **transcript** — uploaded (paste/file) or fetched via a meeting-tool MCP. (Input source differs; output is identical — `03 §5` "input varies, output doesn't.")

**Engine.** One editable prompt: extract (a) open questions raised, (b) decisions reached, each with the **speaker/timestamp** and the moment quoted.

**Findings.**
- `open-question`: a question raised and not resolved on the call. `suggestedQuestion` = the question; `suggestedOwnerHint` = **who spoke to the topic** (mapped to a persona, `03 §5`). `suggestedOptions` = answer forks the platform routes.
- `verbal-decision`: a decision reached on the call. `suggestedOptions`: **Capture into the SoT** (`insert-spec` with proposed `newContent`, citing the meeting+timestamp) / **Dismiss**.

**Notes.** Transcript-sourced items flow into the same Inbox/Timeline as everything else. (The `TRANSCRIPT` citation *kind* is Later; for now these heals cite as `DOC` with the meeting reference in the text.)

## 6. SpecSync  (P1 — cornerstone)

**Purpose.** Keep the SoT authoritative by reconciling it against the specs that live in 3rd-party apps (Confluence/Jira). This is what stops the SoT from becoming just-another-doc-that-drifts.

**Direction (this build).** **Inbound only** (3rd-party → SoT). Writing SoT truth back *out* to Confluence/Jira is **Later** (`00 §5`).

**Discovery — the hard part, solved (the SoT is the query):**
1. **One-time coarse scope** (config, low effort): point SpecSync at a Confluence space / page-tree and/or a Jira project / JQL filter. Not per-item.
2. **SoT-as-query:** for each SoT section, the Claude Code run searches *within that scope* (Confluence/Jira MCP) for content on that topic — "for this known claim, does the source agree, disagree, or stay silent?" This bounds the search instead of trawling a haystack.
3. **Remembered links:** once a human confirms "this SoT section ↔ that external page," the link is stored (a `SoTLink` mapping) so re-syncs are cheap and targeted.
4. **Net-new (the genuinely hard case):** external content *not* in the SoT is surfaced only **within scope**, as low-priority `external-new` "adopt?" findings.

**Trigger.** Manual **"Sync now"** + an optional **routine poll** (the job worker re-runs SpecSync on a cadence). Cadence is a tuning value.

**Findings.**
- `external-divergence`: a linked external doc and the SoT disagree. `statedSpec` = SoT section; `actualCode`/`evidence` = the external content. `suggestedOptions`: **Heal the SoT to match the source** (`heal-spec`) / **Source is wrong — keep SoT** (records the decision; push-out to fix the source is Later) / free-text.
- `external-new`: candidate spec content in scope not yet in the SoT. `severity` = `low`/`info`. `suggestedOptions`: **Adopt into SoT** (`insert-spec`) / **Dismiss**.

**Routing.** `suggestedOwnerHint` = the external doc's author/owner where available, else the SoT section's blame owner (`03 §5`).

**Demo safety.** Pre-confirm one or two SoT↔Confluence links so a "Sync now" reliably produces a clean divergence on stage.

---

## 7. Adding a module later (the extensibility proof)
A new SDLC step = a new `ModuleDefinition` (`03 §2`) + a system prompt that emits the findings schema. No platform change. The roster above already exercises four distinct input sources (PR / repo / transcript / connector) through one contract — that *is* the swappable-engines thesis, demonstrated.
