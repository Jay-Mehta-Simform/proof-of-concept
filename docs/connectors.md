# Connectors

Connectors are how modules reach external surfaces. The whole design is one
sentence: **a connector is a Claude Code MCP server, surfaced on the platform,
with a scope.** We build on Claude Code's existing MCP system rather than
reinventing integrations. See [ADR-0011](adr/0011-connectors-are-mcp-servers.md)
for the decision record.

## What a connector is

A **Connector** = a connected MCP server (Atlassian Rovo, GitHub, Notion, …) +
its **scope**. Connections are **global**: they live at the platform's Claude
**account** level, so every module run inherits them (same account → same
access). There is no per-module binding and no per-run auth — connect once, any
module can use it.

A connector is a **lightweight build-time package** — like a module package but
**without an engine** (connectors only expose MCP tools, they don't run AI):

```
connector manifest {
  id,
  mcpServer,    // the server name as it appears in `claude mcp list`
  scopeSchema,  // this type's scope shape + how to render its picker
}
+ optional ScopePicker UI component
```

## Scope — the "don't scan everything" guardrail

A raw MCP exposes tools (`search`, `getPage`), not a destination. We can't
optimistically scan an entire surface, so **scope is baked into the connector at
connect time** (editable later) and is **global** — one scope per connector, seen
by all modules.

Scope *shape* is **per connector type**, because surfaces differ:

| Connector type | Scope shape |
|---|---|
| Jira / Confluence | container(s) + time window |
| Notion / OneDrive | destination paths (no window) |
| Slack *(out of scope for now)* | a filter rule, e.g. "where @claude is tagged" |

Each type declares its own scope schema + picker UI; everything normalizes
internally to one descriptor the engine consumes:

```
ScopeDescriptor { targets: string[], window?: string, instruction?: string }
```

**Enforcement is soft for now:** the descriptor is passed as a strong instruction
and we allow-list the connector's tools (`mcp__server__*`). We trust the engine to
stay in-scope. Hard enforcement (post-filtering returned items against `targets`)
is future scope.

## How modules and connectors relate

- Connectors are **not owned by modules.** Once connected, any module can use one.
- A module declares **prerequisites** as a **nestable boolean expression over
  connector ids** (`allOf` / `anyOf` / `oneOf`) — not a flat list, and not a
  pre-baked category taxonomy:

  ```
  SpecMaintenance.requires = anyOf['jira', 'confluence']
  // nestable: allOf['notion', anyOf['jira', 'confluence']]
  ```

- A run **may sweep multiple surfaces at once**, but needn't. The module exposes a
  **per-run on/off toggle per surface** to include/exclude a connected connector
  for that run — without mutating the connector.

## Code/repo is a built-in surface, not a connector

Code access splits by workload. PR/diff work is clean over a GitHub MCP, but broad
analysis (Audit, ComplianceCheck, onboarding reverse-spec) needs a **filesystem**
so Claude Code's native `Grep`/`Glob`/`Read` work — pure MCP file reads degrade to
many slow, rate-limited round-trips.

So **code/repo is a built-in primary surface** (always present), backed by a
**maintained per-project clone**. **GitHub stays an *optional* connector** for
PR/issue/review *metadata* — but code *content* comes from the clone, not MCP.

> **Accepted tradeoff:** a persistent clone keeps customer code server-side —
> raised and accepted for simplicity at hackathon scope. Fallback if revisited: an
> **ephemeral per-run shallow checkout** via the connector (clone `--depth 1` →
> analyze → delete), persisting nothing.

## Provisioning into the headless engine (verified feasible)

Verified live on 2026-06-28 against the Atlassian connector:

- **Discover:** `claude mcp list` / `claude mcp get <name>` enumerate connected
  servers with transport, health, and scope — all parseable.
- **Invoke:** a headless run
  `claude --print --permission-mode bypassPermissions --allowedTools mcp__<server>__<tool>`
  successfully called the connector's tools and returned real data
  (`permission_denials: []`, ~13s on haiku). Server names with spaces/dots
  sanitize to underscores (`claude.ai Atlassian Rovo` →
  `mcp__claude_ai_Atlassian_Rovo__*`), so the allow-list is built programmatically.
- **Auth:** connections sit at `claude.ai config` (account) scope and the CLI
  inherits them — no per-run auth.

**Caveat:** OAuth/claude.ai connectors require the account be logged in; a fully
detached CI/cron box with no logged-in account won't have them. Fine for the
hosted-account model — recorded so automation doesn't trip over it.
