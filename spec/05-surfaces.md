# Chronicles — 05 · Surfaces (Product Behaviour)

> What each surface does for the user, refined from `raw.md §5` and reconciled with the architecture (`01`–`04`). Each surface is tier-tagged. Behaviour references the technical files rather than restating them.
>
> The trust contract (`00 §7`) is assumed everywhere: quiet by default, cite or stay silent, honest confirmations, depth one click away, freshness shown.

---

## 1. App shell & navigation  (P1)

- **Rail.** Vertical, hover-expand. Surfaces: Inbox/Radar, Catch me up, Source of Truth, Timeline, Modules, Connectors, Settings + the Self-healing-loop entry + the persona/identity switcher (`01 §6`).
- **Top bar.** Project switcher (far left), current view title, and — on the Inbox — the **scope** control and **Focus** toggle. A ⌘K search affordance is always present.
- **Command palette (⌘K).** Jump to any surface; run actions (toggle Focus, change scope, play the loop, **Ask the SoT**). Filters live; clear "no matches" state.
- **Ask the SoT (P2).** The surviving piece of "ask anything, trust the answer." A grounded query that answers **only** from the active project's SoT + Timeline, with **cite-or-stay-silent** and a freshness flag. Implemented as a Claude Code run over the SoT git repo + an exported Timeline (or mocked if time is short). **Not** a general chatbot.
- **Escape order.** One Escape closes the topmost layer: add-project → switcher → palette → under-the-hood → module detail → digest → open item.

## 2. Projects & onboarding  (P1; onboarding pipeline P0)

- **Switcher.** Lists projects with repo + **health cue** (drift count / audit status / `healthy`). An **All projects** row merges signals. **+ Add project** at the bottom. Switching resets feed, SoT, Timeline, Ask-the-SoT, and Catch-me-up cleanly.
- **Add project (3 steps).** (1) Name + **link a GitHub repo** (searched via the GitHub connector; already-linked repos flagged) + optionally enable Confluence/Jira for this project. (2) **Indexing** — the real background job (`01 §5`) with visible phases (clone → read docs → reverse-spec → map ownership → commit baseline → seed personas), each pending/in-progress/done, cancellable. (3) **Done** — "indexed" confirmation; "Open project" lands on a calm **"Indexing complete — nothing needs you yet"** inbox.
- **Fresh-project honesty.** Until signals accrue: Inbox = "indexing complete, nothing yet"; SoT = "being assembled," names the repo; Timeline = honest empty; Catch me up = "nothing happened yet."

## 3. Inbox / Radar  (P0 spine; P1/P2 refinements)

- **Pulse summary** — one line: blocking count, needs-you count, specs drifting, audits green/not.
- **Scope note** — what the current scope shows and what's hidden.
- **Tiers** — **Blocking** (coral, top) and **Needs you**. **FYI** rolls into a **digest**, reachable via a hint **even outside Focus mode** (fixes a prototype dead-end).
- **Per-item card** — module, headline, metadata (repo/PR ref, owner, age); a quick **resolve/nudge** control and **open** (→ the disposition panel, `§5`).
- **Real filters (P2, but must be real).** The feed is the intersection of: active project (or All), scope, **role preset** (`§11` — a real filter, not a label), and **module mute** (`02 §9` — muting actually stops items). **Blocking always surfaces regardless of role/mute.**
- **Display prefs** — density (roomy/balanced/compact) and presentation (card/hairline/grouped); never drops information.
- **Focus mode (P2)** — banner states Focus is on and how many items are held; only Blocking remains; "Review digest" opens the held items; nothing is lost on exit.
- **States** — brief skeleton on load; calm "all caught up"; fresh-project variant; active feed. Resolve animates the card out.

## 4. Acting on items — dispositions  (P0)

Opening an item reveals its disposition panel. **All dispositions flow through the one capture pipeline (`02 §13`, `03 §6`)** — this is the heart of the product. The panel always offers **"See exactly how this was found → under the hood"** (`01 §3.4`) and, when Jira routing is on, **"Create a Jira ticket from this."**

Per type (the `suggestedOptions` come from the module's finding, `03 §3`):
- **Drift** — stated spec vs actual code; the "deliberate (heal) or bug (file fix)?" fork; capture blocked until a fork or free-text is given; on heal → SoT commit + Timeline; on bug → Jira ticket + Timeline.
- **Question (incl. transcript open-questions)** — answer options + free-text; capture records the **chosen answer as the decision content**; blocked until answered.
- **Audit / Compliance** — findings with severity; dispositions File fix / Mark fixed / Accept risk (written reason) / Route to owner. A high finding can't be silently dismissed.
- **Decision sign-off** — Approve & record / Request changes / Reject — **all recorded** (latter two expect a reason); outcome visible afterward.
- **Spec update** — review the generated spec as a **diff** against the current SoT doc → confirm → inserted with a citation back to the change.
- **Resource / Knowledge-style FYI** — adopt or dismiss; reachable via the digest.
- **Items you don't own** (team/everything scope) — primary becomes **Nudge owner / Follow**; the destructive "dismiss → captured" path is not offered for others' work.
- **Quick-dismiss** (own items) — removes without a decision; **records nothing** and says so.

## 5. Source of Truth  (P0; incl. folded-in Knowledge Transfer)

- **Navigable tree** of SoT documents (rendered whole; `01 §4`). Selecting one opens a reading pane.
- **Live code-sync / drift status** per document; **inline decision citations** pinned to **section anchors** (e.g. "…may live up to 24h — 15-min expiry caused 4% drop-off (Priya Nair, today)").
- **Diffs & history from git** — "view what changed" on a healed section renders the commit diff; "just updated" markers; "supersedes" from commit ancestry.
- **Search** filters the tree as you type; "no specs match" state. *(Wire the search — it was inert in the prototype.)*
- **Knowledge Transfer folds in here:** an "explain/onboard" reading of the SoT, not a separate feature.
- **Self-updating** — the moment a disposition heals a spec, the doc updates and is marked updated, carrying the citation.

## 6. Timeline  (P0)

The canonical decision memory (`02 §8`). Each entry: who & when (attributed persona + role), what (one declarative sentence), why (for a stranger six months later), **alternatives rejected**, **supersedes**, **source citation**, **freshness**, and links (repo/spec commit/ticket). Every resolved item appends an entry automatically; new entries marked just-added. Per project; merges by time under All projects. Honest empty state for fresh projects.

## 7. Catch me up  (P1)

On-demand briefing. **Window** control (Since yesterday / This week / Since I last looked). A human **intro line**; **stat tiles** (decisions captured / self-healed / audit findings open / still need you — emphasised when non-zero); **sections** (Still needs you / Decided / Caught & self-healed). **Live** — assembled from the Timeline + feed, so stats move after you act. Scoped to the active project. Empty: "You're current."

## 8. Modules  (P1)

Each module is a tile: name, one-line description, status, current **engine** (model), **subscribe/mute** (a real filter), and **swap engine** where an alternative exists. Opening a tile → detail overlay, three tabs:
- **Overview** — what it produces, engine (+ swap), subscription.
- **Observability** — headline metrics, a 7-day trend, and a **recent-runs table** — **all from real `module_runs` data** (`01 §3.4`, `02 §9`): when, target, latency, cost, turns, result.
- **Configure** — editable **system prompt(s)** (dirty-state, Save = applies next run, Reset to default; per-prompt). **IntentDrift exposes two prompts** (reverse-spec + comparison) + the **drift-sensitivity** slider. **Audit exposes rulesets.** **SpecSync exposes scope + cadence.** Modules with no tunable prompt omit Configure; all modules have Observability (honest even when idle).

## 9. Connectors  (P1)

Connectors = **surfaced MCPs** (`01 §7`). Real for the demo: **GitHub** (source), **Confluence** (source), **Jira** (two-way — read in, route Action Items out; "Route action items as tickets" toggle + item-type→issue-type mapping; created `CHRON-xxx` reflected on the item). **Slack: out** (`00 §5`). Other connectors listed **"coming soon"**, non-interactive. Connectors are global; per-project codebase linkage happens at add-project time.

## 10. The Self-healing loop walkthrough  (P0 — explanatory)

A five-step guided walkthrough (code changes → drift detected → routed to owner incl. phone → answered in one tap → truth heals), navigable forward/back, with a mobile mock whose state follows each step. **It is the canonical illustration of the real drift disposition (`§4`), not a separate fake flow** — and for the hackathon the *actual* loop is live (the mobile app answers for real, `01 §6`), so the walkthrough explains what the demo then performs.

## 11. Settings & roles  (P1/P2)

- **Role presets** (Developer / QA / BA-Product / Tech Lead) — **real filters** over item types/tiers (per `raw.md §6.2` matrix). Developer suppresses audit noise mid-feature; QA foregrounds audit; etc. Switching changes the inbox. **Blocking always surfaces regardless.**
- **Urgency routing** — the three tiers' meaning is configurable (Blocking interrupts / Needs-you in-feed / FYI digest). *(Per-channel routing — phone/PagerDuty — is Later.)*

---

## Reference: what was inert in the prototype and must be real here
Capture writing to Timeline/SoT/corpus (`02 §13`); the drift answer-fork; question choice recorded; audit dispositions; ownership paths for non-owned items; sign-off reject path; spec-update diff+insert; FYI digest reachable outside Focus; **module mute as a real filter**; **role preset as a real filter**; SoT search wired; Jira link reflected on the item. (Source: prototype `TODO.md`.)
