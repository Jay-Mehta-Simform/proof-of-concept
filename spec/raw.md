# Chronicles — Product Specification

> **North star:** *Ask anything, trust the answer, never lose the why.*
> A living source of truth for engineering teams — the institutional memory and attention layer for the **non-coding** parts of the software delivery lifecycle. Calm by default, full depth one click away.

---

## 0. About this document

**What this is.** A single, exhaustive, behaviour-oriented specification of Chronicles as it is *intended* to work — the north star to build toward. It describes *what the product does* for the people who use it, surface by surface, plus the workflows that cut across surfaces.

**What this is not.** It is not a technical design, an API reference, or a UI style guide. It deliberately avoids implementation internals (data shapes, component structure, code) and visual styling. Where behaviour depends on a rule (e.g. which items a role surfaces), the rule is stated as product behaviour, not as code.

**Audience.** Product and stakeholders evaluating the concept, plus anyone who needs to understand everything Chronicles is meant to do.

**How each feature is described.** For every surface and feature you'll find, where relevant:
- **Purpose** — why it exists.
- **Entry / triggers** — how the user gets there or what causes it.
- **Behaviour** — what it does, step by step.
- **States** — empty, loading, quiet, active, error, completed.
- **Edge cases** — the boundaries and what happens at them.

**Scope.** Everything in this document is treated as in-scope, including items still on the roadmap (§10) — they are described as product behaviour, not as caveats.

---

## 1. Product overview

### 1.1 The problem

Engineering teams don't lose time to *writing* code. They lose it to **everything around the code**:

- the decision nobody can find the reason for;
- the spec that quietly drifted out of sync with the code on `main`;
- the question that sat in a thread for three days because nobody knew who owned it;
- the security finding that no one routed to an owner;
- the context an engineer rebuilds from scratch every Monday after a week heads-down.

These costs are spread across Slack, Jira, email, PRs, wikis, and meetings. No single tool owns them, so they fall through the cracks.

### 1.2 What Chronicles is

Chronicles is a **developer's second inbox**: the institutional-memory and attention layer that sits across the entire delivery lifecycle — requirements, design decisions, implementation, review, QA, and maintenance. It does five things the rest of the toolchain does not:

1. **Grounded answers** — it cites a real source or stays silent. No hallucinated confidence.
2. **Decision memory** — who decided, when, why, what was rejected, and what later superseded it.
3. **Living truth / drift detection** — a self-healing loop that notices when code and documented intent diverge, and closes the gap.
4. **Proactive radar** — it pushes what needs you; you don't go fishing for it.
5. **Swappable engines** — every capability is a tunable, replaceable module behind a shared interface.

### 1.3 The signature behaviour — the self-healing loop

The thing that distinguishes Chronicles from "search over your documents":

> Code changes → Chronicles notices the documented spec no longer matches → it can't infer the *business intent*, so it turns the gap into one precise question and routes it to the right owner → the owner answers in a single tap → the answer becomes an attributed decision that **heals the spec, updates the Timeline, and becomes citable in chat** — all without anyone writing documentation by hand.

The product *demonstrates* this loop as a guided walkthrough (§5.6) and *implements* it as the real disposition behind every drift item (§5.5.1).

### 1.4 Who it serves

The primary user is the **Developer**, working in and around the codebase. Chronicles also serves four other roles, each carrying a different slice of delivery risk:

| Tag | Role | Owns |
|-----|------|------|
| **DEV** | Developer (primary) | Working in and around the code |
| **TL** | Tech Lead | Technical direction, sign-off, team health |
| **PM** | Project Manager (project owner) | Delivery, timeline, cross-team visibility, and all project configuration (connectors, modules, integrations) |
| **PT** | Product Team | Intent, requirements, the "why" behind features |
| **QA** | Quality Assurance | Test coverage and release confidence |

Roles are not access tiers; they are **presets that tune what surfaces** (§5.13, §6.2).

---

## 2. Core concepts & vocabulary

These terms are used throughout. Each is a first-class product concept.

- **Project** — a codebase brought under Chronicles's memory, linked to a real repository. Everything (feed, source of truth, timeline, chat) is scoped per project. A special **All projects** view merges every project's signals.

- **Item** — a single unit of attention in the feed (a drift, a question, an audit, a decision sign-off, a spec update, a resource suggestion, a knowledge guide). Every item has a **type**, an **urgency tier**, an originating **module**, an **owner/scope**, and a **disposition** (the way it resolves).

- **Tier (urgency)** — how loud an item is:
  - **Blocking** — interrupts; sits at the top of the feed.
  - **Needs you** — lands in the feed without interrupting.
  - **FYI** — rolls into a periodic digest; never interrupts.

- **Scope** — the altitude of the feed: **Mine**, **My team**, or **Everything** (org-wide).

- **Module** — a swappable engine that produces signals (IntentDrift, Audit, Open Questions, Decision Capture, Spec Maintenance, Code Consult, Knowledge Transfer, Resource Locator). Each is tunable and can be muted.

- **Engine** — the model/implementation behind a module. Engines can be swapped without changing anything downstream (the module's interface is stable).

- **Connector** — a global integration that brings data **in** (GitHub, Confluence, meeting transcripts) and/or pushes work **out** (Jira, two-way). Connectors are configured once and apply across all projects.

- **Source of Truth** — the navigable spine of specs and documents for a project, each showing live code-sync status and inline decision citations.

- **Timeline (decision memory)** — the chronological record of decisions: who, when, why, the alternatives rejected, and what each decision superseded.

- **Grounding & citation** — every answer or change must trace to a real source (a decision, commit, Slack thread, ticket, audit, doc, or meeting transcript). If it can't, the system stays silent.

- **Freshness** — a flag on any displayed truth indicating whether the cited sources are still current.

- **The loop** — shorthand for the self-healing cycle in §1.3.

- **Focus mode / digest** — a do-not-disturb state that holds non-blocking items in a reviewable digest.

---

## 3. Foundational principles (product-wide behaviours)

These are non-negotiable behaviours that every surface must honour. They are the trust contract with the user.

1. **Quiet by default.** The goal state is an empty inbox. Chronicles surfaces only what genuinely needs a human; everything it can handle silently, it handles silently. Empty and quiet states read as *calm*, never as *broken*.

2. **Cite or stay silent.** No answer, spec line, or claim is shown without a source behind it. When there is no grounded source, the system says so plainly and stops — it never guesses or fills the gap from general knowledge.

3. **Every automated action leaves an attributable record.** "The AI did it" is never an excuse for an untraceable change. Every resolution, heal, approval, rejection, and accepted risk is recorded with *who / when / why*.

4. **The loop must close.** Acting on an item produces real memory: the Timeline gains an entry, the Source of Truth updates where a spec changed, and Code Consult can cite the new decision. A confirmation only ever claims what actually happened.

5. **Never claim an effect you didn't perform.** A quick dismissal that records nothing says so ("removed from your inbox · nothing recorded"); a captured decision says it was captured. Trust compounds only if confirmations are honest.

6. **Depth is always one click away.** Calm on the surface, but any finding, answer, or drift can be opened "under the hood" to see exactly how it was produced.

7. **Freshness is shown wherever truth is shown.** Decisions, answers, and specs carry a freshness signal so the reader always knows whether what they're reading is still current.

---

## 4. Information architecture

Chronicles is a single workspace with a persistent left navigation rail and a top bar that always shows **the active project, the current view, and (in the inbox) the scope**. The surfaces are:

1. **Inbox / Radar** — the proactive attention feed (the home surface).
2. **Catch me up** — on-demand briefing of what changed.
3. **Source of Truth** — specs + live code-sync status (the spine).
4. **Timeline** — decision memory.
5. **Modules** — swappable engines + configuration + observability.
6. **Connectors** — global integrations.
7. **Chat / Consult** — grounded Q&A over the project.
8. **Settings** — role presets + urgency routing.

Plus two always-reachable elements:
- The **Self-healing loop** walkthrough (the hero demonstration).
- A **command palette** (⌘K / Ctrl+K) for keyboard-first navigation and actions.

The top bar also carries the **project switcher** (far left) and **global search**.

---

## 5. Surfaces — detailed behaviour

### 5.1 App shell & navigation

**Purpose.** A calm, fast, keyboard-first frame that stays out of the way until needed.

**Behaviour.**
- **Navigation rail.** A vertical rail listing the eight surfaces plus the self-healing-loop entry and the user identity. It is compact by default and expands to reveal labels on hover, so navigation never competes with content. The active surface is clearly marked.
- **Top bar.** Always shows the project switcher, the current view title, and — on the Inbox — the scope control and the Focus toggle. A search affordance (with the ⌘K hint) is always present.
- **Command palette (⌘K / Ctrl+K).** Opens from anywhere. It lets the user *jump to any surface* and *run actions* (toggle Focus, change scope, play the self-healing loop, ask a specific grounded question). It filters live as the user types and shows a clear "no matches" state when nothing matches.
- **Global search.** Reaches any answer, decision, or document from anywhere (in the intended product, search resolves across the source of truth, the timeline, and chat).
- **Focus mode.** A do-not-disturb state (see §5.3). Toggleable from the top bar and from the command palette.
- **Escape behaviour.** A single Escape press closes the topmost open layer in a sensible order (add-project → project switcher → palette → under-the-hood → module detail → digest → open item), so the user is never trapped.

**States.** The shell is always present; only the central content area changes with the selected surface.

---

### 5.2 Projects & onboarding

**Purpose.** Bring a codebase under Chronicles's memory, and move across a portfolio of codebases from one place.

#### 5.2.1 Project switcher

- **Entry.** The far-left pill in the top bar (project name + a health dot).
- **Behaviour.** Opens a dropdown listing every project. Each row shows the project name, its linked repository, and a **health cue**: a drift count (e.g. "2 drifting"), an audit status (e.g. "1 high"), or **healthy**. An **All projects** row (with a count) merges every project's signals into one feed. A **+ Add project** action sits at the bottom.
- **Switching a project resets context cleanly.** Selecting a project changes the feed, the source of truth, the timeline, the chat thread (a fresh greeting for that project), and the catch-me-up briefing. The user never confuses one codebase's truth for another's.
- **All projects.** When active, the feed, timeline, and pulse merge across every project; the pill shows a neutral/portfolio health dot.

**Edge cases.** The health cue is derived from live signals — a project with any drift or non-green audit reads as needing attention; otherwise it reads healthy.

#### 5.2.2 Add a project (onboarding a codebase)

- **Entry.** "+ Add project" in the switcher.
- **Behaviour (step 1 — define & link).**
  - Name the project.
  - **Link a codebase** by selecting a GitHub repository. GitHub is shown as already connected (org-level). The user **searches the connected org** for the right repo rather than typing exact paths; repos already linked to another project are indicated so they aren't double-added.
  - **Optionally feed from** Confluence and/or Jira as additional grounding sources (these are global connectors, toggled on for this project).
  - The primary action is disabled until both a name and a repo are chosen.
- **Behaviour (step 2 — indexing).** A progress view walks visible phases so the user trusts the system is *reading the code*, not guessing:
  1. Cloning the repository
  2. Reading specs, docs & README
  3. Reverse-speccing the implementation
  4. Mapping ownership from git blame
  5. Building the decision timeline
  Each phase shows pending / in-progress / done; a progress bar advances. Indexing can be cancelled (closing the dialog stops it).
- **Behaviour (step 3 — done).** A calm "indexed" confirmation explains what Chronicles now does (watch for drift, run audits, capture decisions as the codebase moves). "Open project" lands the user on the new project, scoped to *Mine*, with a warm **"Indexing complete"** empty inbox.
- **Result.** The new project is appended to the user's projects, becomes active, and a toast confirms it is now watched.

**Fresh-project states (honesty about a codebase not yet learned).** Until a fresh project has accrued signals:
- The **Inbox** shows "Indexing complete — nothing needs you yet"; drift/audits/questions/decisions will surface as the codebase moves.
- The **Source of Truth** shows "the source of truth is being assembled" and names the repo being read.
- **Chat / Consult** shows a "nothing to ground answers in yet" seeding state naming the repo; no suggestions until the corpus exists.
- The **Timeline** shows an honest empty state rather than inventing history.
- **Catch me up** shows a clean "nothing happened yet" state.

---

### 5.3 Inbox / Radar

**Purpose.** A single feed of everything that actually needs the user, so they stop hunting across Slack, Jira, email and PRs. The product comes to them.

**Entry.** The home surface; also reachable from the rail and command palette.

**Behaviour.**
- **Pulse summary.** A one-line, at-a-glance read of the day's shape before reading a single card — e.g. blocking count, how many things need you, how many specs are drifting, whether audits are green. When nothing needs the user, the pulse reads "All caught up · audits green."
- **Scope note.** A short line under the pulse explains exactly what the current scope is showing and what's hidden (e.g. "Showing the N items you own · M more from your team & org are hidden"), so a change in the feed is never mysterious.
- **Items grouped by urgency.** Items are organised into **Blocking** and **Needs you** tiers so the user always acts first on what's holding others up. Blocking items are visually unmistakable.
- **Per-item card.** Each card shows the originating module, the item's headline, and metadata (repo, reference, owner, age). Two affordances: a quick **resolve/nudge** control and an **open** action that reveals the full disposition (§5.5).
- **FYI handling.** FYI-tier items do **not** clutter the main feed; they roll into a **digest**. A reachable hint ("N FYI items rolled into your digest") opens that digest, so promised FYI items are never actually lost.

**Display preferences (the user's reading comfort, not new information).**
- **Density** — roomy / balanced / compact.
- **Card presentation** — card / hairline / grouped. No presentation drops information; it only changes how the feed reads.

**Focus mode.**
- When on, a banner states Focus is on and how many items are being **held**. Only **Blocking** items remain in the feed; everything else is held in a focus digest.
- "Review digest" opens the held items. Coming out of focus, nothing the system caught is lost.

**States.**
- **Loading** — a brief skeleton so the feed feels fresh and being assembled, not stale.
- **Quiet / all caught up** — a calm empty state reaffirming the north star ("a quiet inbox is the goal"). If the user has resolved sample items, a "replay sample feed" affordance can restore them.
- **Fresh project** — the "indexing complete, nothing yet" variant (§5.2.2).
- **Active** — the populated feed.

**Edge cases.**
- The feed always respects the **active project** (or merges, under All projects), the **scope**, the **role preset**, and **muted modules** simultaneously — switching any of these recomputes the feed and counts.
- Blocking items always surface regardless of role preset (a role can hide noise, never hide something that's blocking).

---

### 5.4 Scope (the same feed at three altitudes)

**Purpose.** Let each role look at the feed at the altitude that matches their responsibility.

**Behaviour.**
- **Mine** — only items the user owns.
- **My team** — the user's items plus their team's.
- **Everything** — all active items across the org (cross-team risk before it escalates).
- **Count chips.** Each scope shows a live count so the user knows how much sits at each altitude before switching.
- **Scope note.** Explains what's shown and what's hidden at the current altitude.
- **Project-aware.** Counts and contents respect the active project — "my team" means *this codebase's* team, not a global blur.

**Edge cases.** Items the user does **not** own surface in *My team* / *Everything* but carry an ownership-aware disposition (§5.5.7) — the user can move them along without pretending they're theirs.

---

### 5.5 Acting on items — the dispositions

This is the heart of the product: **every card resolves into real, attributed memory.** Opening an item reveals a detail panel with the context and the appropriate disposition for its type. The detail panel always offers:
- **"See exactly how this was found" → under the hood** (§6.1) for trust.
- **"Create a Jira ticket from this"** when Jira routing is enabled (§5.12), which files a ticket and links it back to the item.

The dispositions differ by item type, below.

#### 5.5.1 Drift items — the headline flow

**Purpose.** Resolve a contradiction between the documented spec and the actual code — and heal the spec.

**Behaviour.**
- The panel shows the **stated spec** beside the **actual code**, so the divergence is unambiguous.
- It states plainly that Chronicles **cannot infer the business intent** — it needs a human decision before it can heal anything — and asks the real question: *was this deliberate, or a bug?*
- The user chooses one of two forks (or writes their own):
  - **Deliberate — heal the spec to match the code.** Records an attributed decision that *supersedes* the old spec line, updates the relevant Source-of-Truth document to reflect the code, and makes the decision citable in chat.
  - **Unintended — keep the spec, this is a bug.** Records an attributed decision that the documented behaviour stands, preserves the spec, and offers to file a fix (a Jira ticket) — optional.
- An optional note can be attached to either fork and becomes part of the recorded "why."

**States.** Open → choice selected → captured (a "done" confirmation lists exactly what happened: recorded to Timeline / spec healed / now citable). 

**Edge cases.** The capture is blocked until either a fork is chosen or a written answer is provided — Chronicles never records an empty decision. If the drift isn't owned by the user, the ownership disposition applies instead (§5.5.7).

#### 5.5.2 Question items

**Purpose.** Resolve an open question in one move, capturing the *answer* as the content of a decision.

**Behaviour.**
- The panel presents the question with concrete **answer options** (and a free-text "write your own").
- Selecting an option (or writing an answer) and capturing records an **attributed decision whose content is the chosen answer**, updates the spec where applicable, and makes the answer citable in chat.
- Capture is disabled until an option is selected or text is written — the user can never "route an answer" that doesn't exist.

**Edge cases.** Questions that originate from a **meeting transcript** quote the moment they were raised and are routed to the stakeholder who owns that topic, inferred from who spoke to it in the discussion (§6.4).

#### 5.5.3 Audit / security findings

**Purpose.** Give a security or quality finding real dispositions — a high-severity finding can never be silently dismissed.

**Behaviour.** The panel lists findings with severity and location. Available dispositions:
- **Create a fix / file a ticket** — open tracked work (Jira).
- **Mark fixed → record to Timeline** — the finding is resolved; capture it as memory.
- **Accept as a known risk** — requires a written reason, recorded as an explicit, attributed decision ("we knowingly accepted this" is institutional memory too).
- **Route to a teammate** — hand the finding to its owner.
- **See exactly how this was found** — opens the full reasoning (§6.1).

**Edge cases.** Dismissing a finding is never silently relabelled as "resolved & captured"; each disposition records honestly what happened. Accepting a risk without a reason is discouraged (the reason field drives the recorded "why").

#### 5.5.4 Decision sign-off

**Purpose.** Real accountability for a decision that needs approval.

**Behaviour.** The panel shows the rationale and offers three outcomes, **each of which is recorded**:
- **Approve & record** — recorded to the Timeline with the approver's name; rolled out behind the shared interface.
- **Request changes** — sent back with a note; recorded.
- **Reject** — declined with a reason; recorded (the rejected path is memory too).

**Edge cases.** "Request changes" and "Reject" expect a note/reason. The sign-off outcome (approved / changes requested / rejected) is visible afterward so everyone knows whether a decision is actually settled.

#### 5.5.5 Spec updates

**Purpose.** Turn undocumented behaviour into documented spec — with review, not blind trust.

**Behaviour.** The panel lists the undocumented endpoints/behaviour (e.g. "3 endpoints undocumented since #4821"). The user reviews the generated spec and confirms; on confirmation the new spec is **inserted into the relevant Source-of-Truth document**, carrying a citation back to the change that prompted it.

**Edge cases.** Nothing is inserted until the user confirms; the generated content is reviewable as a diff against the current document before it lands.

#### 5.5.6 Resource & knowledge (FYI) items

**Purpose.** Low-urgency, informative items that must still lead somewhere.

**Behaviour.**
- **Resource Locator** items suggest a package/service that fits the spec; the panel explains the suggestion and lets the user adopt or dismiss it. Nothing is changed for the user automatically — it's an FYI.
- **Knowledge Transfer** items announce that an onboarding/explanatory view has been assembled over the source of truth; the panel points to it (openable from the Source of Truth any time).
- Both are reachable via the digest (§5.3) even outside Focus mode, so FYI items are never unreachable.

#### 5.5.7 Acting on items you don't own (ownership paths)

**Purpose.** Move someone else's work along without pretending it's yours.

**Behaviour.** For items owned by a teammate or the org (surfaced in *My team* / *Everything*), the primary disposition becomes ownership-aware:
- **Nudge owner** — a single, polite notification to the owner ("one notification, nothing more").
- **Follow** — receive updates without being interrupted.
- The destructive "dismiss → captured to your Timeline" path is *not* offered for work the user doesn't own.

#### 5.5.8 Capture, completion, and quick-dismiss (cross-type behaviour)

- **The single capture path.** Every disposition that records memory flows through one consistent behaviour: write an **attributed Timeline entry** (who / when / why, plus alternatives and supersedes where relevant), **patch the Source of Truth** where a spec changed, and **feed Code Consult** so the new decision becomes citable. This is how the loop closes for *every* item type, not just drift.
- **Completion confirmation.** After capture, a "done" state inside the panel lists precisely what happened (e.g. "Recorded to the Timeline · The spec was healed to match the code · Code Consult now answers from this decision"). A toast echoes the same, claiming only what actually happened.
- **Quick-dismiss.** The fast resolve control on a card (for items the user owns) removes the item *without attaching a decision*. Because nothing was decided, **nothing is recorded**, and the confirmation says exactly that ("removed from your inbox · nothing recorded"). This keeps the trust contract intact — only real decisions become memory.
- **Resolve animation.** Completing an item animates it out of the feed so finishing work feels closed, not abrupt.

---

### 5.6 The self-healing loop (the hero)

**Purpose.** Demonstrate end-to-end that Chronicles is *more than search over documents* — it maintains itself. It is both a sales/explanatory artifact and the reference implementation of §5.5.1.

**Entry.** The "Self-healing loop" entry in the rail, or "Play the self-healing loop" in the command palette.

**Behaviour.** A five-step guided walkthrough, navigable forward/back and by clicking any step:
1. **Code changes.** A developer ships a normal commit — `refreshToken()` now issues 24-hour tokens. Nobody filed a ticket to update the docs.
2. **Drift detected.** IntentDrift reverse-specs the new code and diffs it against the documented 15-minute expiry; a **blocking** drift item appears in the owner's inbox.
3. **Routed to owner.** Because the *business intent* can't be inferred, the system routes **one precise question** to the right owner — including their **phone** (a single notification, a single question).
4. **Answered.** The owner answers in **one tap** on the phone; the answer is captured as an attributed decision the moment it's given. (The walkthrough includes a working phone mock with a one-tap answer.)
5. **Truth heals.** The decision lands on the Timeline, the spec updates to match the code, and Code Consult now answers correctly — citing that decision. The system got smarter.

**States.** Each step shows a stage visual (the code diff, the drift card, the heal result) and a phone mock whose state follows the step (locked-screen notification → one-question answer screen → answered confirmation → quiet). The walkthrough loops (the final step offers "Restart").

**Relationship to the real flow.** The loop is the canonical illustration of the drift disposition (§5.5.1); the real drift item implements the same answer-fork and the same healing behaviour.

---

### 5.7 Source of Truth

**Purpose.** The spine — the canonical answer to "how is this *supposed* to work" — kept in lockstep with the code.

**Entry.** The rail; Knowledge Transfer items and decision citations also lead here.

**Behaviour.**
- **Navigable tree.** Specs and documents organised into groups (Specs, Docs). Selecting one opens it in a reading pane.
- **Live code-sync status.** Each document shows whether it is **in sync with code**; when code and spec diverge, a drift item is raised *before* the page goes stale.
- **Inline decision citations.** Within a document, the claims that came from a decision are cited inline (e.g. "Refresh tokens may live up to 24h for mobile sessions — a 15-min hard expiry caused a 4% session drop-off (Priya Nair, today)"), so the reader sees *why* a spec says what it says without leaving the page.
- **Search.** A search field filters the tree as the user types; a clear "no specs match" state appears when nothing matches.
- **Self-updating.** The moment a decision heals a spec (via a disposition in §5.5), the relevant document updates and is marked "just updated," carrying the citation back to the change. Specs reflect reality, not last quarter's intent.
- **Per project.** Each project has its own tree and documents — no shared blur.

**States.**
- **Populated** — tree + reading pane.
- **Fresh / assembling** — honest "source of truth is being assembled" state naming the repo (§5.2.2).
- **Search-empty** — "no specs match '…'."

**Edge cases.** Decisions reached **verbally in a meeting** are captured into the relevant spec, and a spec updated from a transcript cites the meeting and the moment it was decided (§6.4) — a spec is never left stale just because the agreement happened on a call.

---

### 5.8 Timeline (decision memory)

**Purpose.** Who, when, why — plus the alternatives rejected and what each decision superseded. The institutional memory no general AI can replicate, because it's *this team's* history.

**Entry.** The rail; also where resolved items flow.

**Behaviour.** A chronological record. Each entry carries:
- **Who & when** — attributed name + role and a timestamp.
- **What** — the decision in one declarative sentence.
- **Why** — written so a new engineer six months later understands the trade-off without the original context.
- **Alternatives rejected** — the road not taken, each with the reason it was rejected.
- **Supersedes** — what this decision replaced (so no one acts on an outdated decision believing it's current).
- **Source citation** — what it was grounded in (commit / Slack / ticket / audit / doc / transcript), so the record is verifiable.
- **Freshness flag** — whether the record is still current.
- **Links** — to the relevant repo, spec, ticket.

**Behaviour (live).** Every item resolved through a disposition (§5.5) appends a real entry here automatically — documenting the decision is never a separate chore. New entries are marked as just-added.

**States.**
- **Populated** — the chronological list.
- **Empty (fresh project)** — honest "no decisions captured yet"; entries appear as code and discussions move.

**Edge cases.** Per project (each codebase's history is clean and attributable); under *All projects* the histories merge by time.

---

### 5.9 Catch me up (on-demand briefing)

**Purpose.** Re-enter context after being heads-down or on leave, without reading everything.

**Entry.** The rail.

**Behaviour.**
- **Window control.** Choose the briefing window: **Since yesterday**, **This week**, or **Since I last looked**.
- **Intro line.** A short, human sentence framing what moved on this project in that window — "the quiet things Chronicles handled, and the few that still want you."
- **Headline stats.** Tiles for *decisions captured*, *changes self-healed*, *audit findings open*, and *still need you* — the shape of what happened in seconds. "Still need you" is emphasised when non-zero.
- **Sections.**
  - **Still needs you** — what's waiting on the user right now (each opens its disposition).
  - **Decided** — what the team settled in the window (attributed).
  - **Caught & self-healed** — what the system resolved without anyone's intervention.
- **Live.** The briefing is assembled from the live Timeline + feed, so the stats and sections **move after the user acts** on things — never a frozen snapshot.

**States.**
- **Populated** — stats + the relevant sections (sections appear only when they have content).
- **Empty** — "You're current. Nothing moved in this window."

**Edge cases.** Scoped to the active project, so catching up on one codebase doesn't drown the user in another's news.

---

### 5.10 Chat / Consult (grounded answers)

**Purpose.** Ask anything about the codebase in plain language and get an answer you can trust — *cite the answer, or stay silent.*

**Entry.** The rail; the command palette can also ask a specific question directly.

**Behaviour.**
- **Per-project greeting & suggestions.** Each project opens with a greeting describing what its corpus can answer and a set of starter suggestions drawn from that corpus. Switching projects resets the thread.
- **Grounded answers.** A grounded answer shows:
  - **Citation chips tagged by kind** — DECISION / COMMIT / SLACK / TICKET / AUDIT / DOC / TRANSCRIPT — so the user can verify exactly where the answer came from.
  - A **freshness flag** — e.g. "Verified against payments-api · today" — so the user knows whether the cited sources are still current.
- **Cite or stay silent.** When the project's index has no grounded source for the question, the system **declines to answer** with an explicit, visually-distinct "I don't have a grounded source for that… rather than guess, I'll stay silent" message — and suggests connecting the source it lives in. It never fabricates a confident-sounding answer.
- **Live memory.** A decision just captured through a disposition becomes **citable here immediately** — the corpus is live, not a static snapshot.
- **Footer reassurance.** The composer reaffirms the contract: "Grounded in your code, specs & the decision Timeline — cite the answer, or stay silent. Never lose the why."

**States.**
- **Ready** — greeting + thread + suggestions.
- **Seeding (fresh project)** — "nothing to ground answers in yet," naming the repo being indexed; no suggestions until the corpus exists.

**Edge cases.** Under *All projects*, chat grounds in the primary project's corpus. When sources conflict, the system prefers the most recent decision and surfaces the conflict rather than silently choosing.

---

### 5.11 Modules (swappable engines)

**Purpose.** Every capability is a tunable, replaceable engine behind a shared interface. This surface is where a PM reasons about, tunes, and monitors the system's behaviour.

**Entry.** The rail. Each module is a tile.

**The modules.**
| Module | Produces |
|--------|----------|
| **Code Consult** | Grounded chat answers, each citing the Timeline and source files. |
| **IntentDrift** | Blocking & needs-you drift items — contradictions between documented spec and actual code. |
| **Audit** | Audit findings grouped by concern, mapped to requirements and rated for severity. |
| **Open Questions** | Precise routed questions to the right owner, on web and mobile. |
| **Decision Capture** | Attributed Timeline entries — who decided, when, and why. |
| **Spec Maintenance** | Spec-update items when code & decisions drift from the docs. |
| **Knowledge Transfer** | Onboarding & explanatory views assembled over the source of truth. |
| **Resource Locator** | Suggestions of packages & services that fit the spec. |

**Tile behaviour.** Each tile shows the module name, a one-line description, a status (e.g. "2 drifting", "Running", "Ready", "Idle"), its current **engine**, a **subscribe/mute** toggle, and (where an alternative exists) a **swap engine** action.

**Mute / subscribe.** Muting a module **actually stops its items surfacing in the feed** — turning something off means it's off. A muted tile is visually de-emphasised.

**Swap engine.** Swapping the engine behind a module (e.g. "GPT-4o + your index" → "Claude 3.7", "spec-diff v1" → "spec-diff v2 (beta)") takes effect behind the shared interface — *nothing downstream changes*. A confirmation states exactly that.

**Module deep-dive.** Opening a tile reveals a detail overlay with three tabs:

- **Overview** — what the module produces, its engine (with swap), and its subscription state (with the same mute toggle).
- **Observability** — full operational visibility:
  - Headline **metrics** (e.g. runs/week, average latency, findings/drifts raised, acceptance rate, % cited, rating).
  - A **7-day activity trend**.
  - A **recent-runs table** (when, target, latency, result), colour-coded by outcome.
  This lets a PM see whether a module is healthy and earning its place.
- **Configure** — tune behaviour without redeploying:
  - **Editable system prompt(s)** in a code editor, with dirty-state, **Save** (applies on the next run), and **Reset to default**. Saving and resetting are per-prompt.
  - **IntentDrift exposes two prompts** — a **Reverse-spec** prompt (code → spec) and a **Comparison** prompt (reverse-spec vs documented intent) — switchable, so each half of drift detection is tuned independently. Edited prompts are flagged.
  - **IntentDrift also exposes a drift-sensitivity slider** — Conservative (only hard contradictions) → Balanced → Aggressive (also flag ambiguous intent) — with a live description of what the current setting means.
  - **Audit exposes rulesets** — OWASP Top 10, PCI-DSS, Secret scanning, Dependency CVEs — toggled on/off to scope scans to what matters.

**Edge cases.** Modules with no tunable prompt (e.g. an always-on capture engine) omit the Configure tab. Every module has observability data, including modules with no current activity (shown honestly).

---

### 5.12 Connectors (integrations)

**Purpose.** Plug Chronicles into the tools the team already lives in. Connectors are **global** — configured once across all projects (per-project codebase linkage happens at add-project time; the *integrations* themselves are global).

**Entry.** The rail.

**Connected connectors.**
- **Jira (two-way).** Reads requirements and tickets *in*, and routes action items *out* as well-described tickets.
  - **Route action items as tickets** toggle — controls whether Chronicles creates work in Jira at all.
  - **Item-type → Jira issue-type mapping** table (e.g. Audit finding → Bug, Open question → Task, Drift → Story, Decision sign-off → Task), so the right kind of work is filed in the right place.
  - When routing is on, every item's detail panel offers **"Create a Jira ticket from this"**, which files a ticket and **reflects the created link back on the item** ("linked to LODE-xxx").
- **GitHub (source).** Ingests code, PRs, commits, and ownership via blame. The backbone source.
- **Confluence (source).** Ingests specs and product docs into the unified store.

**Meeting transcription (source).** A first-class grounding source so decisions made *verbally* aren't lost when the call ends (§6.4). Provided by upload or by connecting a meeting tool. Handled as a tunable, swappable module like every other engine.

**Coming soon.** Clearly-marked roadmap connectors (e.g. Slack, Linear, Zoho Projects, ServiceNow, PagerDuty, Notion) so the team knows what's planned without expecting it to work yet. These are non-interactive and labelled.

**Edge cases.** Disabling Jira routing removes the "Create a Jira ticket" affordance from item panels. A created ticket's link persists on the item it came from.

---

### 5.13 Settings & roles

**Purpose.** Tune which streams reach whom and how loudly. Quiet by default; pick a role preset and adjust.

**Entry.** The rail.

**Behaviour.**
- **Role presets.** Choosing a role changes what the feed surfaces (see §6.2 for the full matrix):
  - **Developer** — drift on your code and routed questions; **no audit noise mid-feature**.
  - **QA** — audit findings, test & coverage gaps, drift in areas you own.
  - **BA / Product** — open questions, spec changes, user-story elicitation.
  - **Tech Lead** — decisions awaiting sign-off and cross-team conflicts.
  A role preset is a **real filter**, not a label — switching it changes the inbox.
- **Urgency routing.** The three tiers are configurable in meaning and behaviour:
  - **Blocking** → interrupts; top of feed.
  - **Needs you** → lands in the feed, no interruption.
  - **FYI** → rolls into a digest, never interrupts.
  So "blocking" means what the team agrees it means.

**Edge cases.** Regardless of role preset, **Blocking** items always surface — a role can suppress noise but never hide something that's blocking.

---

## 6. Cross-cutting behaviours

### 6.1 Trust & transparency

The behaviours that make engineers actually believe the system. These apply everywhere, not to a single surface.

- **Citations everywhere truth is shown.** Chat answers carry kind-tagged citation chips; Source-of-Truth documents carry inline decision citations; Timeline entries carry a source citation. Every claim is verifiable.
- **Freshness everywhere.** Decisions, answers, and specs carry a freshness signal so the reader always knows whether what they're reading is still current.
- **Cite or stay silent.** When there's no grounded source, the system declines rather than guesses (§5.10). This is a feature, surfaced visibly, not a failure.
- **Under the hood.** Any audit (and any drift) can be opened to a full inspector with tabs:
  - **Steps** — the sequence of operations with timings (scope resolved → static analysis → concern checks → findings compiled & deduped).
  - **Agents & prompts** — which agents ran, their roles, and the actual prompt sent.
  - **Tools** — the tools used and their versions/roles (e.g. Semgrep, CodeQL, git-blame).
  - **Raw findings** — the unfiltered findings with code excerpts.
  - **Reasoning trace** — the step-by-step reasoning that produced the verdict.
  This lets a user trust a result by inspecting *how* it was produced — and lets a TL rely on the system in front of stakeholders.
- **Attributable records.** Every automated action leaves a who/when/why record (§3.3).
- **Honest confirmations.** The system never claims an effect it didn't perform (§3.5).

### 6.2 Roles — how each changes the experience

A role preset tunes which item **types** surface (Blocking always surfaces regardless). The intended mapping:

| Role | Surfaces (non-blocking) | Deliberately quiet about |
|------|--------------------------|--------------------------|
| **Developer** | Drift, Questions, Decisions, Spec updates, Resource, Knowledge | Audit noise mid-feature |
| **QA** | Audit, Drift, Spec updates, Resource | Decision sign-off chatter |
| **BA / Product** | Questions, Spec updates, Decisions, Knowledge | Low-level drift/audit detail |
| **Tech Lead** | Decisions, Drift | Day-to-day FYI streams |

The role preset composes with scope, project, and module-mute — the feed is always the intersection of all four.

### 6.3 The memory model — how the loop closes

A single, consistent behaviour underlies *every* resolution that records memory (§5.5.8):

1. The user makes a real decision on an item (heal/keep, answer, approve/reject, accept-risk, document, adopt).
2. Chronicles writes an **attributed Timeline entry** (who/when/why + alternatives + supersedes + source + freshness).
3. Where a spec changed, it **patches the relevant Source-of-Truth document**, carrying a citation back to the decision.
4. It **feeds the chat corpus**, so the decision is immediately citable in Code Consult.
5. **Catch me up** stats and sections move to reflect the new state.

Quick-dismiss (no decision) records nothing and says so. This is what makes "never lose the why" true: documenting the decision *is* the act of resolving it.

### 6.4 Meeting transcriptions — capturing the spoken "why"

So much intent never reaches a ticket — it's decided out loud on a call. Chronicles pulls that into the same machinery as everything else.

- **Ingestion.** Transcripts are a **first-class grounding source**, provided by upload or by connecting a meeting tool, handled by a tunable, swappable module.
- **Question extraction.** The system extracts the **open questions** raised in a meeting ("we never circled back on that" stops happening).
- **Owner routing.** Each extracted question is routed to the stakeholder who owns that topic, with the owner **inferred from who spoke to it** in the transcript — grounded in the discussion, not guessed.
- **Spec capture.** Decisions reached on a call become **draft spec updates** the user can confirm, so specs stay current without anyone transcribing by hand.
- **Traceability.** A transcript-sourced answer or spec change **cites the meeting and the timestamp** it was decided (the TRANSCRIPT citation kind), so any change traces back to the conversation behind it.
- **Same pipeline.** Transcript-derived items flow into the same Inbox/Radar and Timeline as everything else — spoken decisions get the same attribution and follow-through as written ones.

---

## 7. End-to-end workflows

These stitch the surfaces together into the journeys the product is built around.

### 7.1 Onboard a codebase (PM)
Add project → name it → search the GitHub org and link the repo → optionally attach Confluence/Jira → watch the indexing phases → land on a calm "indexing complete" inbox. The project now appears in the switcher with a health cue, has an assembling Source of Truth and Timeline, and a seeding chat — all of which fill in as Chronicles learns the code.

### 7.2 Catch a drift live and heal it (the hero — DEV/TL)
A commit changes behaviour → IntentDrift raises a **blocking** drift in the inbox → the owner opens it, sees stated-spec vs actual-code → answers the "deliberate or bug?" fork → on "deliberate," the decision is recorded, the spec heals, and Code Consult now cites it. The same drift, opened a second time, is gone from the feed and present in the Timeline. *This is the "this isn't just RAG" moment.*

### 7.3 Answer a routed question on mobile (DEV)
A question is routed to the owner's phone as a single notification → one question, one tap → the answer is captured as an attributed decision and the spec updates itself — the team is unblocked without the owner opening a laptop.

### 7.4 Re-enter after being away (DEV/TL)
Open **Catch me up** → pick the window → read the intro + stats → scan "Still needs you," "Decided," and "Caught & self-healed" → act on what's waiting; the stats move as you do. Context rebuilt in under a minute.

### 7.5 Resolve a security finding (QA/DEV)
Audit raises a finding → open it → review findings and (optionally) the full under-the-hood reasoning → choose a disposition (file a fix / mark fixed / accept as risk with a reason / route to owner). Whatever the outcome, it's recorded honestly to the Timeline — a HIGH finding can't vanish silently.

### 7.6 Sign off a decision (TL)
A sign-off item arrives → open it → Approve & record / Request changes / Reject (with reason) → the outcome is recorded with your name and is visible to the team, so everyone knows whether it's settled.

### 7.7 Ask and verify (any role)
Open Chat / Consult → ask in plain language → read the answer with its citation chips and freshness flag → click through a citation to its source. If the corpus can't ground it, the system says so rather than guessing.

### 7.8 Tune the system (PM)
Open Modules → open a module → read Observability to judge its health → Configure its prompt(s), drift sensitivity, or audit rulesets → optionally swap its engine (nothing downstream changes) → or mute it entirely (its items stop surfacing).

### 7.9 Capture a spoken decision (PM/PT)
Connect a meeting transcript → Chronicles extracts open questions and routes them to the right owners → decisions reached on the call arrive as draft spec updates → confirm them → the Source of Truth updates, citing the meeting and timestamp.

---

## 8. State & empty-state catalogue

A consolidated view of the calm/honest states the product must get right (the difference between "calm" and "broken").

| Surface | Quiet / empty state | Loading / transitional | Fresh-project state |
|---------|---------------------|------------------------|---------------------|
| Inbox | "All caught up" — quiet, reaffirms the north star | Skeleton feed (brief) | "Indexing complete — nothing needs you yet" |
| Source of Truth | — | — | "The source of truth is being assembled," names repo |
| Timeline | "No decisions captured yet" | — | Honest empty (no invented history) |
| Catch me up | "You're current. Nothing moved in this window." | — | Clean "nothing happened yet" |
| Chat / Consult | (greeting + suggestions) | — | "Nothing to ground answers in yet," names repo |
| Add project | — | Indexing phases + progress | — |
| Modules | Module shown "Idle" honestly | — | Observability shows real (or no) activity |
| Search (SoT / palette) | "No specs match" / "No matches" | — | — |

---

## 9. Reference tables

### 9.1 Item types & dispositions
| Type | Module | Primary disposition(s) |
|------|--------|------------------------|
| Drift | IntentDrift | Heal spec (deliberate) / Keep spec & file fix (bug) |
| Question | Open Questions | Pick or write an answer → recorded as a decision |
| Audit | Audit | File fix / Mark fixed / Accept risk (with reason) / Route to owner |
| Decision | Decision Capture | Approve / Request changes / Reject — all recorded |
| Spec | Spec Maintenance | Review generated spec → insert into Source of Truth |
| Resource | Resource Locator | Adopt or dismiss (FYI) |
| Knowledge | Knowledge Transfer | Open the generated onboarding view (FYI) |

### 9.2 Urgency tiers
| Tier | Behaviour |
|------|-----------|
| Blocking | Interrupts; top of feed; always surfaces regardless of role |
| Needs you | In feed; no interruption |
| FYI | Rolls into digest; never interrupts |

### 9.3 Scope
| Scope | Shows |
|-------|-------|
| Mine | Items the user owns |
| My team | The user's + their team's |
| Everything | All active items across the org |

### 9.4 Citation kinds (Chat / Timeline)
`DECISION` · `COMMIT` · `SLACK` · `TICKET` · `AUDIT` · `DOC` · `TRANSCRIPT`

### 9.5 Connectors
| Connector | Direction | Role |
|-----------|-----------|------|
| GitHub | Source (in) | Code, PRs, commits, ownership via blame |
| Confluence | Source (in) | Specs & product docs |
| Meeting transcripts | Source (in) | Spoken decisions & questions |
| Jira | Two-way | Read tickets in; route action items out as issues |
| Slack, Linear, Zoho Projects, ServiceNow, PagerDuty, Notion | — | Coming soon |

### 9.6 Keyboard / command behaviours
| Action | Behaviour |
|--------|-----------|
| ⌘K / Ctrl+K | Open the command palette (jump + actions) |
| Esc | Close the topmost open layer in order |
| Command palette | Filter destinations & actions live; "no matches" state |

---

## 10. Roadmap (treated as in-scope)

These are part of the product direction and are described here as behaviour to build toward.

- **Warm dark theme.** A theme option that takes the calm warm-paper canvas to a warm-charcoal one, preserving the coral/green semantics (coral = attention/blocking, green = good/resolved). It applies across every surface.
- **Deeper meeting transcription.** Full realisation of §6.4 — multi-tool ingestion, speaker-attributed routing, and draft-spec generation as a standard part of the loop.
- **More connectors.** Promotion of the "coming soon" set (Slack, Linear, Zoho Projects, ServiceNow, PagerDuty, Notion) from roadmap to connected, each as either a source, a two-way integration, or an urgency-routing channel.
- **Velocity / project pulse.** A delivery-health view across a project (and the portfolio) — considered and intentionally deferred so the core memory + attention loop lands first; folded in once the spine is trusted.
- **Configurable urgency channels.** Per-tier routing to specific channels (e.g. blocking → phone/PagerDuty, needs-you → in-app, FYI → digest), so "how loudly" is fully in the team's control.

---

*End of specification.*
