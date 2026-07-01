# ADR-0011 — Connectors are Claude Code MCP servers

**Status:** Accepted · **Date:** 2026-06-28 · supersedes the loose connector notes in
[ADR-0009](0009-module-anatomy-config-versioning-observability.md) and the
"Connectors" stub in [`/docs/modules.md`](../modules.md).

## Context

Modules detect drift across surfaces (code, Jira, Confluence, meetings…). Those
external surfaces have to be reached somehow. We are built **on top of Claude
Code**, which already has a mature MCP system. We do not want to reinvent
integrations, auth, or transport.

A raw MCP server, however, exposes *tools* (`search`, `getPage`, `getIssue`) — it
has **no notion of "scan *this* Confluence space."** We cannot optimistically scan
an entire surface across every connector; that is neither feasible nor safe. So
the connector model has to add **scope** on top of the bare MCP connection.

## Decision

### 1. A Connector is a connected Claude Code MCP server
Connectors are exactly the MCP servers the platform's Claude Code account is
connected to (Atlassian Rovo, GitHub, Notion, …). We do **not** re-implement
integrations. Discovery and health come from the CLI: `claude mcp list` /
`claude mcp get <name>`.

**Feasibility — verified live (2026-06-28).** A headless run
(`claude --print --permission-mode bypassPermissions --model haiku
--allowedTools mcp__claude_ai_Atlassian_Rovo__getAccessibleAtlassianResources`)
**successfully invoked the claude.ai Atlassian connector** and returned real data
(`xyz.atlassian.net`, cloud id, Jira+Confluence scopes), `permission_denials: []`,
~13s, ~$0.04. So both halves hold: connectors are **discoverable** (`mcp list`
parses name/transport/health/scope) and **invokable headless**
(`--allowedTools mcp__<server>__<tool>`; server names sanitize spaces/dots →
underscores, so the allow-list is built programmatically).

### 2. Connections are global (account-level), not per-module
The probe showed the Atlassian connector at **`claude.ai config` scope** — the
*account* holds it and the CLI inherits it. In the hosted product the platform's
Claude account owns the connections, so a connected surface is **visible to every
module run** (same account → same access). There is **no per-module connector
binding and no per-run auth.** Connectors are shared infrastructure; once
connected, any module can use them.

### 3. Scope is baked into the connector at connect time, and is global
Because access is global, **scope lives on the connector**, set when it's
connected (and editable later). One scope per connector; all modules see the same
slice. This is the "don't scan everything" guardrail.

### 4. Scope shape is per-connector-type; it normalizes to one descriptor
Scope is not universal: Jira/Confluence ≈ *container + window*; Notion/OneDrive ≈
*destination paths* (no window); Slack ≈ a *filter rule* ("where @claude is
tagged"). So **each connector type declares its own scope schema + config UI**,
and the platform renders the right control. Internally everything normalizes to a
uniform descriptor the engine consumes:

```
ScopeDescriptor { targets: string[], window?: string, instruction?: string }
```

### 5. A Connector is a lightweight build-time package
Mirrors a module package (see [ADR-0009](0009-module-anatomy-config-versioning-observability.md))
**minus the engine** — connectors have no engine; they only expose MCP tools.

```
connector manifest {
  id,
  mcpServer,         // the server name as it appears in `claude mcp list`
  scopeSchema,       // shape of this type's scope + how to render it
}
+ optional ScopePicker UI component
```

### 6. Modules declare connector prerequisites as a boolean expression
Not a flat array — a **nestable boolean expression over connector ids**
(`allOf` / `anyOf` / `oneOf`). Modules name the connectors they need directly; we
do **not** pre-categorize connectors into a taxonomy.

```
SpecMaintenance.requires = anyOf['jira', 'confluence']
// nestable: allOf['notion', anyOf['jira','confluence']]
```

### 7. A run may sweep multiple surfaces; the module exposes a per-run toggle
One run can scan several connected surfaces at once, but needn't. The module
exposes a **per-run on/off toggle per surface** to include/exclude a connected
connector for that run — **without mutating the connector.**

### 8. Scope enforcement is soft now, hard later
The `ScopeDescriptor` is passed as a **strong instruction** and we allow-list the
connector's tools (`mcp__server__*`, tool-level, not record-level). We **trust the
engine to stay in-scope** for now. Hard enforcement — post-filtering returned
items against `targets` and discarding out-of-scope hits — is **future scope.**

### 9. Code/repo is a built-in surface backed by a persistent per-project clone
Code access splits by workload: PR/diff work is clean over a GitHub MCP, but broad
analysis (Audit, ComplianceCheck, onboarding reverse-spec) needs a **filesystem**
so Claude Code's native `Grep`/`Glob`/`Read` work — pure MCP file reads degrade to
many slow, rate-limited round-trips.

We therefore treat **code/repo as a built-in primary surface** (always available),
backed by a **maintained per-project clone**. **GitHub remains an *optional*
connector** for PR/issue/review *metadata* (and, future, event triggers) — but
code *content* comes from the clone, not MCP. "Everything is a connector" is
**not** adopted: code is special because it is always present and filesystem-bound.

**Accepted tradeoff:** a persistent clone means customer code lives server-side.
This was raised and consciously accepted for simplicity/speed at hackathon scope.
The documented fallback, if revisited, is an **ephemeral per-run shallow checkout**
(`git clone --depth 1` via the connector's creds → analyze → delete) — nothing
persisted — sourced through the GitHub connector.

## Consequences

- The platform needs a **Connectors** surface (list/connect/health/scope), backed
  by `claude mcp list`/`get` — first-class, separate from Modules.
- Each connector run is provisioned by building `--allowedTools` from the
  connected server name and passing the normalized `ScopeDescriptor` as
  instruction + context to the headless engine.
- **Caveat:** OAuth/claude.ai connectors require the account be logged in; a fully
  detached CI/cron box with no logged-in account would not have them. Fine for the
  hosted-account model; record it so we don't trip over it in automation.
- Module prerequisite resolution evaluates a boolean expression against the set of
  connected connectors before a run; unmet → block with guidance.
