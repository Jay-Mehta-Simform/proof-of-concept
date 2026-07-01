# Chronicles — 01 · Architecture

> Technical design for the hackathon build. Real working logic, pragmatically scoped (see `00 §5`). Where a choice trades polish for ship-speed, that's deliberate.

---

## 1. System shape (one picture in words)

```
┌──────────────┐     ┌──────────────┐
│  Web app     │     │  Mobile app  │     two clients, one API
│ (Next.js UI) │     │ (Expo/RN)    │
└──────┬───────┘     └──────┬───────┘
       │  HTTPS (short-poll for live state)  │
       └──────────────┬─────────────────────┘
                      ▼
        ┌─────────────────────────────┐
        │  API (Next.js route handlers)│  ← deployed on a NODE HOST WITH DISK
        │  + Job worker(s)             │     (NOT serverless)
        └───┬─────────┬─────────┬──────┘
            │         │         │
   ┌────────▼──┐ ┌────▼─────┐ ┌─▼─────────────────────┐
   │ Postgres  │ │ Git repos│ │ Headless Claude Code   │
   │ (Drizzle) │ │ on disk: │ │ runs (spawned per job) │
   │ metadata, │ │ • code   │ │  └─ uses MCP connectors│
   │ Timeline, │ │   clone  │ │     (GitHub/Jira/      │
   │ jobs,     │ │ • SoT    │ │      Confluence)       │
   │ personas  │ │   git    │ └────────────────────────┘
   └───────────┘ └──────────┘
```

Two data stores deliberately: **Postgres** for relational/queryable state (Items, Timeline, jobs, personas, runs), and **on-disk git repos** for the code clone and the **Source of Truth** (so we get diffs/history/blame for free — see §4).

## 2. Stack

| Layer | Choice | Notes |
|------|--------|------|
| Language | **TypeScript** everywhere | One language across web, mobile, API |
| Web UI | **Next.js** (App Router) | All-in-one: also hosts the API route handlers |
| API | **Next.js route handlers** | Shared by both clients. *Open decision (deferred to the team): split into a dedicated API service (Hono/Express/Nest) if 20 people fighting over Next routes proves painful. The domain logic must live in framework-agnostic modules either way (see §8) so the split is cheap if taken.* |
| Mobile | **Expo / React Native** | Thin companion app; headline feature = answer routed questions (§6) |
| DB | **Postgres + Drizzle ORM** | Migrations in repo |
| Git | **server-side git** via `simple-git` (shelling to `git`) | Per-project SoT repo + code clone (§4, §5) |
| AI | **headless Claude Code CLI** | All engines (§3) |
| Jobs | **in-process worker + a `jobs` table** | Background execution + short-poll status (§3.3) |
| Connectors | **MCP servers** Claude Code is connected to | Surfaced, not rebuilt (§7) |

**Deployment:** a single Node host with a **persistent disk** (Railway / Render / Fly / a VM). **Not Vercel-serverless** — we spawn child processes (`claude`, `git`), keep repo clones on disk, and run multi-minute jobs. One environment is enough for the hackathon.

## 3. The AI engine model — headless Claude Code

**Every** AI operation (reverse-spec, comparison, audit, compliance, resource-location, "Ask the SoT") is a **headless Claude Code run** spawned from the job worker. There is no direct Anthropic-API code, no custom RAG.

### 3.1 Invocation
Spawn `claude` (child process) with, broadly:
```
claude -p
  --output-format json
  --append-system-prompt "<the module's editable system prompt>"
  --tools "Read,Grep,Bash,Glob"          # per-module allow-list
  --permission-mode bypassPermissions     # unattended
  --add-dir <project code clone>
  --add-dir <project SoT git repo>
  --mcp-config <connectors the module requires>   # GitHub / Jira / Confluence
  --model <engine's model>                 # 'swap engine' = change this (or the prompt)
```
Parse the JSON result: `result` (assistant text — the module's findings payload), `session_id`, `num_turns`, `total_cost_usd`, `is_error`. Sessions are resumable via `--resume` / `--session-id` (used for follow-ups / "under the hood").

> Reference pattern: `Jay-Mehta-Simform/the-token-burners/claude-headless-demo` (`lib/claude-runner.js` — `runClaude` / `buildArgs`).

### 3.2 Structured output
The module's system prompt instructs Claude Code to **emit findings as JSON only**, matching the **findings schema** in `03-module-contract.md §3`. The worker validates it (zod). On invalid JSON, retry once with a corrective message; on second failure the run is marked `failed` (honest — no fabricated findings).

### 3.3 Execution = background jobs + short-poll
No engine call is synchronous over HTTP.
- Client `POST`s an action (e.g. "Run IntentDrift on PR #123") → API inserts a row in `jobs` (`queued`) → returns a `jobId`.
- A worker picks up `queued` jobs (concurrency-capped, e.g. 3), spawns the Claude Code run, streams nothing — just awaits completion, then writes results (Items/findings) and a `module_runs` row.
- Client **short-polls** `GET /jobs/:id` → `queued → running → done | failed`, showing phase/progress. On `done`, it refetches the affected surface.
- **Onboarding indexing uses the same machinery** (phases = clone / read docs / reverse-spec / commit baseline).

### 3.4 "Under the hood" = real run data
The inspector (Steps / Agents & prompts / Tools / Raw findings / Reasoning) is populated from the **actual Claude Code session**: the system prompt sent, tools invoked (from the session transcript), `num_turns`, `total_cost_usd`, latency, and the raw `result`. Observability metrics (runs/week, avg latency, cost, acceptance rate) aggregate over `module_runs`. **This is real, not mocked.**

## 4. Source of Truth = git, per project

Each project owns a **server-side git repository** of markdown spec files. It is **separate** from the ingested code clone (which is read-only input).

- **Files:** human-readable markdown documents (a document = an ordered container of sections). Rendered whole for reading; **citations and "just updated" markers pin to section/heading anchors**.
- **Every mutation is a commit:** author = the deciding persona, message = the decision rationale, committed by the worker programmatically.
- **Diffs / history / "supersedes":** derived from `git log` / `git diff` between commits. A spec-changing Timeline entry stores the **commit SHA**; "view what changed" renders that commit's diff — even months later.
- **Freshness** is derived from commit recency relative to the code it describes.
- **Three (and only three) ways the SoT changes:** (a) a user uploads spec files; (b) a human answers an engine-raised question and marks the spec stale → heal commit; (c) a connector pushes spec detail (human-in-loop — *Later*). All three go through the **capture pipeline** (`03 §5`) and produce a commit + Timeline entry.

## 5. Ingestion (onboarding)

A background job (§3.3) with visible phases:
1. **Clone** the selected GitHub repo to disk (the code clone).
2. **Read** README / `/docs` / (optionally) Confluence pages via MCP → existing specs.
3. **Reverse-spec** the implementation (Claude Code run) → generated baseline.
4. **Map ownership** from `git blame` → persona ownership map.
5. **Commit the baseline** to a freshly-initialised SoT git repo.
6. **Seed personas** from the code repo's commit authors (§6).

Real for any repo. For the **demo project**, the committed baseline is **hand-curated** so the hero drift lands crisply (`06 §demo-scenario`).

## 6. Identity — seeded personas (no auth)

- **Personas** are seeded at onboarding from the repo's commit authors (name, email, avatar, role preset). No OAuth, no passwords.
- The web app has a **"who am I" switcher**; the mobile app uses a **per-persona PIN / magic-link**.
- **Routing maps a PR author → a persona** by email/username. Attribution everywhere (Timeline, commits, sign-offs) uses the acting persona. This looks fully real on stage without auth infrastructure.
- *Later:* swap personas for real GitHub OAuth.

## 7. Connectors = surfaced MCPs

- A **Connector** is an **MCP server the platform's Claude Code is connected to**. The Connectors surface lists them and shows "connected" when the MCP is configured. We do **not** re-implement any integration.
- **Modules declare the connectors they require** (`03 §2`); the worker passes those via `--mcp-config` to that module's run.
- **Real for the demo:** GitHub (code/PRs), Jira/Atlassian (file Action Items), Confluence (ingest docs). **Action Items** are filed by a Claude Code run (or a direct MCP call) through the **Jira MCP**, and the created key (`CHRON-xxx`) is reflected back on the Item.
- **"Coming soon"** connectors (Slack, Linear, Zoho, ServiceNow, PagerDuty, Notion) are listed, non-interactive — *Later*.

## 8. Code organisation (for ~20 people in parallel)

The single most important structural rule, because of the team size:

- **Domain logic is framework-agnostic.** The capture pipeline, the module-run orchestration, SoT/git operations, routing, and the Drizzle schema live in plain TS modules (e.g. `/core/*`), imported by Next route handlers. This (a) makes the deferred API-split cheap and (b) lets people work without colliding in the framework layer.
- **The module contract (`03`) is built and frozen FIRST**, by the core team. Until it exists and is stable, the four module owners are blocked. After it exists, each module owner works in **isolation against a fixture** (a sample SoT + sample PR diff → expected findings JSON).
- **Suggested ownership lanes:** core/platform (contract, capture pipeline, SoT/git, jobs, API), web shell + Inbox/SoT/Timeline UI, mobile app, connectors/MCP wiring, and **one person per module** (IntentDrift / Audit / ComplianceCheck / ResourceLocator).

## 9. Real-time

**Short polling everywhere.** No websockets, no push, no SMS. The mobile app polls for questions assigned to the active persona; the web app polls job status and the feed. This is the explicit hackathon choice — "good enough," not optimal.

## 10. Explicit non-goals (for the hackathon)

Multi-tenancy, real auth, RBAC/access control, webhooks, horizontal scale, cost controls beyond a concurrency cap, data residency, and engine accuracy guarantees are **out of scope**. They are noted where relevant as *Later*.
