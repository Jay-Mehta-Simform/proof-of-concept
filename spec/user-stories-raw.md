# Chronicles — User Stories

> **North star:** *Ask anything, trust the answer, never lose the why.*
> A living source of truth for engineering teams — the non-coding spine of the SDLC. Calm by default, full depth one click away.

---

## Why this matters in the SDLC

Engineering teams don't lose time to writing code. They lose it to **everything around the code**: the decision nobody can find the reason for, the spec that quietly drifted out of sync with `main`, the question that sat in a thread for three days, the security finding nobody routed to an owner, the context an engineer rebuilds from scratch every Monday.

Chronicles attacks that surface area. It is the **institutional memory and attention layer** that sits across the entire delivery lifecycle — requirements, design decisions, implementation, review, QA, and maintenance — and does five things the rest of the toolchain doesn't:

1. **Grounded answers** — cite the source or stay silent. No hallucinated confidence.
2. **Decision memory** — who decided, when, why, what was rejected, and what later superseded it.
3. **Living truth / drift detection** — the self-healing loop that notices when code and intent diverge.
4. **Proactive radar** — it pushes what needs you; you don't go fishing for it.
5. **Swappable engines** — every capability is a tunable, replaceable module.

The stories below describe the **product as intended** — the ideal experience the vision points at. They are grouped by surface, and written from the point of view of the people who carry SDLC risk: the **Developer** (primary user), the **Tech Lead**, the **Project Manager** (the project owner), the **Product Team**, and the **QA** role the product also serves.

**Roles used in this document**

| Tag | Role |
|-----|------|
| **DEV** | Developer — the primary user, working in and around the codebase |
| **TL** | Tech Lead — owns technical direction, sign-off, and team health |
| **PM** | Project Manager — the **project owner**: owns delivery, timeline, cross-team visibility, and all project configuration (connectors, modules, integrations) |
| **PT** | Product Team — owns intent, requirements, and the "why" behind features |
| **QA** | Quality Assurance — owns test coverage and release confidence |

---

## Epic 1 — Onboarding & Projects

*Bringing a codebase under Chronicles's memory.*

- **As a PM,** I want to add a new project by name, so that I can start building a source of truth for a codebase that isn't tracked yet.
- **As a PM,** I want to link a GitHub repository when I create a project, so that Chronicles indexes the real code and not a description of it.
- **As a PM,** I want to search my connected GitHub org for the right repo, so that I link the correct codebase without typing exact paths.
- **As a PM,** I want to optionally attach Confluence and Jira sources to a new project, so that Chronicles grounds answers in our specs and tickets from day one.
- **As a DEV,** I want to watch the indexing progress through clear phases, so that I trust the system is reading the codebase rather than guessing.
- **As a DEV,** I want to land in a calm "indexing complete" state for a fresh project, so that I'm not confronted with noise before the system actually knows anything.
- **As a TL,** I want each project to show a health cue (drift count, audit status, or "healthy") in the switcher, so that I can triage which codebase needs me at a glance.
- **As a PM,** I want to switch between every project from one place in the top bar, so that I can move across the portfolio without re-orienting each time.
- **As a PM,** I want an "All projects" view that merges every project's signals, so that I can see the whole delivery surface in one feed.
- **As a DEV,** I want my project context (chat thread, source of truth, feed) to reset cleanly when I switch projects, so that I never confuse one codebase's truth for another's.
- **As a PT,** I want a brand-new project to honestly say "the source of truth is being assembled," so that I'm never shown fabricated confidence about a codebase Chronicles hasn't learned yet.

---

## Epic 2 — Inbox / Radar (proactive attention)

*The product comes to you. You don't go fishing.*

- **As a DEV,** I want a single feed of everything that actually needs my attention, so that I stop hunting across Slack, Jira, email, and PRs to find what's mine.
- **As a DEV,** I want a one-line pulse summary at the top of my inbox, so that I understand the shape of my day before reading a single card.
- **As a DEV,** I want items grouped into urgency tiers (Blocking / Needs you / FYI), so that I always act on the thing that's holding others up first.
- **As a DEV,** I want blocking items marked with a coral edge, so that the highest-risk work is impossible to miss.
- **As a DEV,** I want a quiet "all caught up" state when there's genuinely nothing, so that an empty inbox feels like calm, not a system that's broken.
- **As a DEV,** I want a brief skeleton-loading state, so that I perceive the feed as fresh and being assembled rather than stale.
- **As a DEV,** I want to choose how dense the feed is (roomy / balanced / compact), so that the inbox matches how I read.
- **As a DEV,** I want to choose how cards are presented (card / hairline / grouped), so that the feed fits my preference without losing information.
- **As a DEV,** I want the feed to be filtered to the active project, so that switching projects shows me only that codebase's attention items.
- **As a DEV,** I want FYI-tier items rolled into a digest by default, so that low-urgency information never interrupts focused work.
- **As a DEV,** I want a reachable way to open that digest, so that the FYI items I was promised are never actually lost.
- **As a TL,** I want the radar to push the things that need me rather than make me pull them, so that nothing critical waits on me remembering to look.

---

## Epic 3 — Scope (mine / team / everything)

*The same feed at three altitudes.*

- **As a DEV,** I want to scope the feed to just my items, so that I can focus only on what I own.
- **As a TL,** I want to scope the feed to my team's items, so that I can see what's blocking anyone I'm responsible for.
- **As a PM,** I want to scope the feed to everything across the org, so that I can spot cross-team risk before it reaches me as an escalation.
- **As a DEV,** I want count chips for each scope, so that I know how much sits at each altitude before switching.
- **As a DEV,** I want a short note explaining what each scope is showing, so that I'm never confused about why the feed changed.
- **As a TL,** I want scope counts to respect the active project, so that "my team" means this codebase's team, not a global blur.
- **As a TL,** I want a clear owner path for items I don't own (nudge / follow / reassign), so that I can move someone else's work along without pretending it's mine.

---

## Epic 4 — Acting on items (the dispositions)

*Every card resolves into real, attributed memory.*

### Drift items (the headline flow)
- **As a DEV,** I want a drift item to show the stated spec beside the actual code, so that I can see exactly where intent and implementation diverged.
- **As a DEV,** I want the drift card to ask the real question (was this deliberate, or a bug?), so that I'm making a decision, not just dismissing an alert.
- **As a DEV,** I want to answer "deliberate — keep the new behaviour," so that the spec heals to match reality and the decision is recorded with my name.
- **As a DEV,** I want to answer "bug — revert to intended behaviour," so that a fix is filed instead of the spec being quietly rewritten around a mistake.
- **As a TL,** I want a drift answer to route to the right owner when it isn't mine, so that the person with context makes the call.
- **As a DEV,** I want capturing a drift decision to update the relevant source-of-truth document, so that the spec stops lying the moment the decision is made.

### Question items
- **As a DEV,** I want an open question presented with concrete answer options, so that I can resolve it in one move instead of drafting a reply.
- **As a DEV,** I want my chosen answer recorded as the content of the decision, so that the "why" is captured, not just the fact that something was answered.
- **As a DEV,** I want to be prevented from routing an answer before I've picked one, so that I never send an empty decision.
- **As a PT,** I want answered questions to appear in the decision history, so that product intent is preserved alongside engineering decisions.
- **As a DEV,** I want open questions that originate from a meeting transcript to quote the moment they were raised, so that I have the conversational context behind the question.
- **As a PM,** I want a question surfaced from a transcript to be routed to the stakeholder who actually owns that area, so that the right person answers instead of the question circling the team.
- **As a TL,** I want the system to identify the likely owner from who spoke about a topic in the meeting, so that routing is grounded in the discussion rather than guessed.

### Audit / security findings
- **As a QA,** I want an audit item to list its findings with severity, so that I can see what the scan caught and how serious it is.
- **As a DEV,** I want real dispositions on a finding (create a fix / file a ticket / accept the risk / route to owner), so that a high-severity finding can't be silently dismissed.
- **As a TL,** I want accepting a risk to be recorded as an explicit, attributed decision, so that "we knowingly accepted this" is part of the institutional memory.
- **As a DEV,** I want "see exactly how this was found" to open the full reasoning, so that I can trust a finding before I act on it.

### Decision sign-off
- **As a TL,** I want to approve a decision and have it recorded with my name, so that sign-off is real accountability, not a vanishing click.
- **As a TL,** I want to request changes or reject a decision with a reason, so that the rejected path is captured as memory too.
- **As a PM,** I want sign-off outcomes (approved / rejected / changes requested) to be visible, so that I know whether a decision is actually settled.

### Spec updates
- **As a PT,** I want a spec-update item to generate a draft I can review, so that I'm confirming real content rather than trusting an invisible action.
- **As a PT,** I want to see the generated spec as a diff against the current document, so that I understand exactly what's changing.
- **As a PT,** I want my confirmation to insert the new spec into the source of truth, so that undocumented endpoints actually become documented.

### Resource & knowledge (FYI)
- **As a DEV,** I want a resource-locator item to actually open the resource it points to, so that an FYI leads somewhere instead of an empty panel.
- **As a DEV,** I want a knowledge-transfer item to show its content, so that I can absorb context without chasing the original author.

### Across all items
- **As a DEV,** I want resolving any item to produce a real, attributed Timeline entry (who / when / why), so that the "never lose the why" promise holds for every action.
- **As a DEV,** I want a toast that only claims what actually happened, so that I can trust the system's confirmations.
- **As a DEV,** I want a satisfying resolve animation as a card leaves the feed, so that completing work feels closed, not abrupt.

---

## Epic 5 — The self-healing loop (the hero)

*Code drifts → a question is routed → a human answers → the spec heals. The loop closes itself.*

- **As a TL,** I want to watch the full self-healing loop end to end, so that I understand how a PR turns into a routed question and then into a healed spec.
- **As a DEV,** I want a drift detected from a real PR to be turned into a plain-language question, so that I don't have to read a diff to understand what decision is being asked of me.
- **As a DEV,** I want that question routed to me wherever I am — including a one-tap answer on my phone, so that I can unblock the team without opening my laptop.
- **As a TL,** I want my answer to become an attributed decision and heal both the spec and the timeline automatically, so that resolving the drift is the same action as documenting it.
- **As a PM,** I want the loop to demonstrate that this is more than search-over-documents, so that I can see the difference between a wiki and a system that maintains itself.
- **As a PT,** I want the loop to close without anyone writing documentation by hand, so that our specs stay current as a side effect of normal work.

---

## Epic 6 — Source of Truth

*The spine — specs plus live code-sync status.*

- **As a DEV,** I want a navigable tree of the project's specs and documents, so that I can find the canonical answer to "how is this supposed to work."
- **As a DEV,** I want each document to show its live code-sync / drift status, so that I know whether the spec can still be trusted.
- **As a DEV,** I want decision citations embedded inline in a document, so that I can see *why* a spec says what it says without leaving the page.
- **As a PT,** I want the source of truth scoped per project, so that each codebase has its own canonical specs rather than a shared blur.
- **As a DEV,** I want to search the source of truth and have the tree filter as I type, so that I reach the right document quickly.
- **As a PT,** I want a fresh project to honestly show "source of truth is being assembled" and name the repo, so that I'm never shown a hollow tree pretending to be complete.
- **As a TL,** I want the source of truth to update the moment a decision heals a spec, so that the spine reflects reality, not last quarter's intent.
- **As a PT,** I want decisions reached verbally in a meeting to be captured into the relevant spec, so that a spec file isn't left stale just because the agreement happened on a call instead of in a ticket.
- **As a DEV,** I want a spec updated from a transcript to cite the meeting and the moment it was decided, so that I can trace the change back to the conversation that drove it.

---

## Epic 7 — Timeline (decision memory)

*Who, when, why — plus what was rejected and what superseded it.*

- **As a TL,** I want a chronological record of decisions with who decided and when, so that accountability survives people leaving the team.
- **As a DEV,** I want each decision to capture *why* it was made, so that the next person doesn't re-litigate a settled question.
- **As a TL,** I want each decision to list the alternatives that were rejected, so that future readers understand the road not taken.
- **As a DEV,** I want a decision to show what later superseded it, so that I never act on an outdated decision believing it's current.
- **As a DEV,** I want each decision to cite the source it was grounded in (commit / Slack / ticket / audit / doc / transcript), so that I can verify the record.
- **As a DEV,** I want a freshness flag on decisions, so that I can tell at a glance whether a record is still current.
- **As a PM,** I want the timeline scoped per project, so that each codebase's history is clean and attributable.
- **As a PT,** I want a fresh project to show an honest empty timeline, so that I trust the system isn't inventing history.
- **As a DEV,** I want every item I resolve to flow into the timeline automatically, so that documenting the decision is never a separate chore.

---

## Epic 8 — Catch Me Up (on-demand briefing)

*The "I've been heads-down / I was on leave" surface.*

- **As a DEV,** I want an on-demand briefing of what changed, so that I can re-enter context after focused work without reading everything.
- **As a DEV,** I want to choose the briefing window (since yesterday / this week / since I last looked), so that the catch-up matches how long I've been away.
- **As a DEV,** I want a short intro line plus headline stat tiles, so that I get the shape of what happened in seconds.
- **As a DEV,** I want a "still needs you" section, so that I immediately see what's waiting on me after being away.
- **As a TL,** I want a "decided" section, so that I can see what the team settled while I was heads-down.
- **As a TL,** I want a "caught & self-healed" section, so that I can see what the system resolved without anyone's intervention.
- **As a DEV,** I want the briefing stats to move after I act on things, so that the catch-up reflects the live state, not a frozen snapshot.
- **As a DEV,** I want the briefing scoped to the active project, so that catching up on one codebase doesn't drown me in another's news.
- **As a PM,** I want a clean empty state for a fresh project, so that "nothing happened yet" reads as calm rather than broken.

---

## Epic 9 — Chat / Consult (grounded answers)

*Ask anything — cite the answer, or stay silent.*

- **As a DEV,** I want to ask questions about the codebase in plain language, so that I can get answers without grepping or interrupting a teammate.
- **As a DEV,** I want every grounded answer to show citation chips tagged by kind (DECISION / COMMIT / SLACK / TICKET / AUDIT / DOC / TRANSCRIPT), so that I can verify where the answer came from.
- **As a DEV,** I want a freshness flag on answers, so that I know whether the cited sources are still current.
- **As a DEV,** I want the system to say "I can't ground this" rather than guess when it has no source, so that I never act on a confident-sounding hallucination.
- **As a DEV,** I want chat scoped to the active project with project-specific suggestions, so that answers are grounded in the right codebase.
- **As a DEV,** I want a per-project greeting and starter suggestions, so that I know what this project's corpus can actually answer.
- **As a DEV,** I want a fresh project to show a "seeding the corpus" state naming the repo, so that I understand why it can't answer yet.
- **As a DEV,** I want a decision I just captured to become citable in chat, so that the system's memory is live, not a static snapshot.
- **As a PT,** I want answers to cite the decision history, so that product questions resolve to the actual recorded "why."

---

## Epic 10 — Modules (swappable engines)

*Every capability is a tunable, replaceable engine.*

- **As a PM,** I want to see every capability as a module tile, so that I understand what produces the signals I'm acting on.
- **As a PM,** I want each module to show what it produces, its engine, and its subscription state, so that I can reason about the system's behaviour.
- **As a PM,** I want to swap the engine behind a module, so that I'm never locked into one provider or model.
- **As a PM,** I want to edit each module's system prompt with dirty-state and save/reset, so that I can tune behaviour without redeploying anything.
- **As a PM,** I want the intent-drift module to expose both its reverse-spec prompt (code → spec) and its comparison prompt (spec vs intent), so that I can tune each half of drift detection independently.
- **As a PM,** I want a drift-sensitivity slider, so that I can dial how aggressively the system flags divergence.
- **As a QA,** I want the audit module to expose rulesets (OWASP / PCI / secrets / dependencies), so that I can scope scans to what matters for this project.
- **As a PM,** I want full observability per module (metrics, a 7-day activity trend, and a recent-runs table), so that I can see whether a module is healthy and earning its place.
- **As a DEV,** I want to mute a module's subscription and have its items actually stop surfacing in my feed, so that turning something off means it's off.
- **As a PM,** I want to jump straight from a module tile into configure-and-observe, so that tuning and monitoring live in one place.

---

## Epic 11 — Connectors (integrations)

*Chronicles plugs into the tools the team already lives in.*

- **As a PM,** I want to manage global connectors in one place, so that integrations are configured once across all projects.
- **As a PM,** I want a two-way Jira connector, so that Chronicles can both read tickets and route action items back as issues.
- **As a PM,** I want to toggle "route action items as tickets," so that I control whether Chronicles creates work in Jira.
- **As a PM,** I want a mapping table from item type to Jira issue type, so that the right kind of work is filed in the right place.
- **As a DEV,** I want a "create a Jira ticket from this" action in an item, so that I can turn an attention item into tracked work without leaving Chronicles.
- **As a DEV,** I want a created ticket reflected back on the item (linked to LODE-xxx), so that I can see what's already been filed.
- **As a PM,** I want GitHub and Confluence configured as grounding sources, so that answers and specs draw on our real code and docs.
- **As a PM,** I want a meeting-transcription source connected (e.g. an upload or a meeting-tool integration), so that what gets decided on calls becomes grounding material alongside code and docs.
- **As a PM,** I want clearly-marked "coming soon" connectors, so that I know what's on the roadmap without expecting it to work yet.

---

## Epic 12 — Meeting transcriptions (capturing the spoken "why")

*So much intent never reaches a ticket — it's decided out loud on a call. This pulls that into the source of truth.*

- **As a PM,** I want meeting transcripts ingested as a first-class grounding source, so that decisions made verbally aren't lost the moment the call ends.
- **As a PM,** I want to provide a transcript by upload or by connecting our meeting tool, so that capturing a meeting fits how the team already works.
- **As a DEV,** I want the system to extract the open questions raised in a meeting, so that "we never circled back on that" stops happening.
- **As a PM,** I want each extracted question routed to the stakeholder who owns that topic, so that the right person is asked instead of the whole team being pinged.
- **As a TL,** I want the owner inferred from who spoke to a topic in the transcript, so that routing is grounded in the actual discussion.
- **As a PT,** I want decisions reached on a call turned into draft spec updates I can confirm, so that our spec files stay current without anyone transcribing by hand.
- **As a DEV,** I want a transcript-sourced answer or spec change to cite the meeting and the timestamp it was decided, so that I can trace any change back to the conversation behind it.
- **As a DEV,** I want transcript-derived items to flow into the same inbox/radar and timeline as everything else, so that spoken decisions get the same attribution and follow-through as written ones.
- **As a PM,** I want transcription handled by a tunable, swappable module like every other engine, so that we can change providers and tune extraction without redeploying.

---

## Epic 13 — Settings & roles

*Tune what surfaces to who.*

- **As a DEV,** I want to choose a role preset (Developer / QA / BA-Product / Tech Lead), so that the system surfaces the signals relevant to my job.
- **As a DEV,** I want the Developer preset to suppress audit noise mid-feature, so that I'm not pulled out of flow by things that aren't mine yet.
- **As a QA,** I want the QA preset to foreground audit and test signals, so that quality risk is front and centre for me.
- **As a TL,** I want my role preset to actually change what appears in the feed, so that the preset is a real filter, not a label.
- **As a TL,** I want to configure urgency routing, so that blocking items reach me through the right channel at the right intensity.
- **As a PM,** I want urgency tiers to be configurable, so that "blocking" means what our team agrees it means.

---

## Epic 14 — App shell & navigation

*The frame everything lives in — calm, fast, keyboard-first.*

- **As a DEV,** I want a hover-expand icon rail, so that navigation stays out of the way until I need it.
- **As a DEV,** I want a command palette (⌘K) to jump between surfaces and run actions, so that I can move without reaching for the mouse.
- **As a DEV,** I want the command palette to be filterable, so that I can find any destination or action by typing a few letters.
- **As a DEV,** I want a Focus mode that holds non-urgent items in a digest, so that I can do deep work without the radar interrupting me.
- **As a DEV,** I want to review the held digest when I come out of focus, so that nothing the system caught during focus is lost.
- **As a DEV,** I want the top bar to always show the active project, current view, and scope, so that I always know where I am and what I'm looking at.
- **As a DEV,** I want a global search in the top bar, so that I can reach any answer, decision, or document from anywhere.
- **As a DEV,** I want the interface to be calm by default with depth one click away, so that the product never overwhelms me but never hides the detail when I want it.

---

## Epic 15 — Trust & transparency (cross-cutting)

*The behaviours that make engineers actually believe the system.*

- **As a DEV,** I want to open "under the hood" on any audit and see the steps, the agents and prompts, the tools used, the raw findings, and the reasoning trace, so that I can trust a result by inspecting how it was produced.
- **As a TL,** I want the system to refuse to fabricate (cite or stay silent), so that I can rely on it in front of stakeholders.
- **As a PM,** I want every automated action to leave an attributable record, so that "the AI did it" is never an excuse for an untraceable change.
- **As a PT,** I want freshness flags everywhere truth is shown, so that I always know whether what I'm reading is still current.
- **As a DEV,** I want the system to never claim an effect it didn't perform, so that my trust compounds rather than erodes.

---

*End of user stories.*
