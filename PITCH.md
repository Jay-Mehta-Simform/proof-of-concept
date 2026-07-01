# Chronicles — Judges Pitch

> *Ask anything, trust the answer, never lose the why.*
> Delivery target: ~5 minutes spoken + a Q&A arsenal for the defeater questions. Speak the **bold** lines; the rest is connective tissue.

---

## PART 1 — The pain (open here; make them feel it, ~45s)

> **"Quick show of hands — who's ever shipped a feature, and three months later nobody on the team could remember *why* it works the way it does?"**

Engineering teams don't lose their time to *writing* code. They lose it to **everything around the code**:

- The decision nobody can find the reason for.
- The spec that quietly drifted out of sync with `main` — the doc says 15 minutes, the code says 24 hours, and nobody noticed.
- The question that sat in a Slack thread for three days because nobody knew who owned it.
- The security finding nobody routed to an owner.
- The hour every engineer burns every Monday rebuilding context they had on Friday.

> **"None of this is a coding problem. It's a coordination and memory problem — and it's smeared across Slack, Jira, Confluence, email, PRs, and meetings. No single tool owns it, so it falls through the cracks."**

Your wiki is stale the day after you write it. Your tickets capture *what*, never *why*. Your decisions live in someone's head until they quit.

> **"And here's what changed in the last eighteen months: AI now writes code faster than any team can review it, let alone document it. Multi-agent systems ship changes in loops, around the clock — and they don't stop to update the spec. AI forgets that documentation existed for a reason. Your docs aren't just drifting anymore. They're rotting at machine speed."**

---

## PART 2 — The insight (~30s)

> **"We have brilliant tools for *writing* code now. What we don't have is a system that remembers *why*, notices when reality drifts from intent, and brings the right question to the right person — without anyone writing documentation by hand."**

> **"And it's not only humans who need that anymore. An AI agent grounds its next change on whatever 'truth' you hand it. Feed it a stale spec and it builds on the mistake — confidently, and fast. The faster AI moves, the more it needs a source of truth that heals itself. That's the trust substrate the whole agentic workflow now runs on — for the humans *and* the agents."**

That's Chronicles: **the institutional-memory and attention layer for the non-coding parts of the software lifecycle.** A developer's second inbox. Calm by default, full depth one click away.

---

## PART 3 — The hero, shown live (~2 min — this is the demo)

> **"Let me show you the one thing that makes this different. Watch the loop close itself."**

1. **A real PR changes behaviour** — `refreshToken()` now issues 24-hour tokens. Nobody updated the docs. *(Run IntentDrift on the PR.)*
2. **Chronicles catches the drift** — it reverse-specs the code, compares it to our Source of Truth, and sees the contradiction: the spec says 15 minutes, the code says 24 hours. A **blocking** item appears.
3. **It can't read our minds** — was that deliberate or a bug? So it turns the gap into **one precise question** and routes it to the person who wrote the PR. *(Pick up the phone.)*
4. **One tap on the phone** — *"Deliberate, keep 24h."*
5. **Watch the truth heal, live** — *(back to the desktop)* — the spec updates itself with a diff, the Timeline records **who decided, when, and why**, and now if I ask the system "how long do refresh tokens live?" it answers **24 hours and cites that exact decision.**

> **"That is not search over your documents. The system just maintained itself. The spec stopped lying, the decision is captured forever with a name attached, and nobody wrote a single line of documentation."**

---

## PART 4 — The objection you're all thinking (~1 min — DO NOT SKIP)

> **"Now — some of you are thinking: 'I have Claude Code. Why wouldn't I just use that?' Great question. Here's the honest answer: you should. And we did — Chronicles is *built on* Claude Code."**

> **"Claude Code is a phenomenal *engine*. But it's per-developer, per-session, and pull-based. It answers when you ask it. It has no memory of your *team's* decisions, no shared source of truth that stays true, and no way to notice drift and route a question to the right human while you're asleep."**

Think of it this way:

- **Claude Code is the compiler. Chronicles is the CI/CD, the issue tracker, and the wiki-that-never-goes-stale — for your team's *intent*.**
- A single dev in a Claude Code session **cannot** answer "*why* did we decide 24h, who decided it, and what did we reject?" — because that memory was never written down anywhere. **Chronicles makes that memory exist**, as a side effect of normal work.
- And because we're built on top of it, **every integration you've already connected to Claude Code — GitHub, Jira, Confluence — just shows up as a connector.** We didn't rebuild a single integration. We don't reinvent the AI. **We turn Claude Code's per-session intelligence into durable, shared, attributed *team* memory.**

> **"We're not competing with Claude Code. We're the institutional layer it was always missing."**

---

## PART 5 — The breadth (~30s)

> **"And drift is just one workflow step. The whole platform is built around a single contract: any AI step that reads your code or specs — security audit, compliance check, dependency suggestions, even pulling decisions out of a meeting transcript — produces findings, the platform turns them into routed questions, and every answer becomes durable, cited memory."**

> **"Each of those is a swappable module. Adding a new step to your delivery lifecycle is one prompt — the platform does everything else: routing, accountability, healing the source of truth. That's the product. The engines are interchangeable; the *memory and the loop* are the moat."**

---

## PART 6 — Close (~20s)

> **"AI is only going to write code faster. The bottleneck — and the risk — is everything around it: the coordination, the context, the *why*, and a source of truth that can keep pace. Chronicles keeps your SoT actually true, so a decision is never lost and your team *and your agents* can trust what they build on next."**

> **"Ask anything. Trust the answer. Never lose the why."**

---
---

# Q&A ARSENAL — rebuttals to the defeater questions

Keep these tight and confident. Each is one breath.

**Q: "Why not just use Claude Code / Cursor / Copilot directly?"**
> They're per-developer, per-session, pull-based engines with no team memory. We're built on Claude Code — we add the three things it structurally can't: a shared **source of truth that stays true**, **attributed decision memory**, and a **proactive loop** that routes the right question to the right person. Compiler vs. CI/CD.

**Q: "Why now? This problem has existed forever."**
> The pain is old; the *urgency* is new. AI agents now generate and merge changes faster than any human can review or document them, and they don't update the spec when they're done. Documentation used to drift over quarters — now it rots in days. And agents themselves ground on that documentation, so a stale SoT makes AI compound its own errors. The faster development gets, the more an auto-healing source of truth stops being a nice-to-have and becomes infrastructure.

**Q: "Isn't this just a wiki / Confluence / Notion?"**
> Wikis rot the moment you write them, because keeping them current is a manual chore nobody does. Ours is **self-healing** — it detects when code contradicts the doc and turns it into a one-tap decision that heals the doc. The spec stays true as a *byproduct* of shipping, not as homework.

**Q: "Isn't this just RAG / AI search over our docs?"**
> RAG retrieves what's written. It can't tell you the written thing is now **wrong**. Our differentiator is noticing the drift and closing it — plus **cite-or-stay-silent**: if there's no grounded source, we refuse rather than hallucinate.

**Q: "AI hallucinates — why would I trust it to touch my specs?"**
> The AI never silently changes anything. It can only **raise a question**; a human makes the decision, and that's what heals the spec. Every change carries who/when/why, every claim cites a real source, and you can open any finding to see the exact reasoning and cost behind it. The AI proposes; your team disposes — on the record.

**Q: "Your drift/audit detection will be noisy and imperfect."**
> On purpose, the engines are tunable, swappable black boxes — and they are **not** the product. A noisy finding is just a question someone dismisses in one tap; a real one becomes permanent memory. Each engine improves independently without touching the platform. **The platform is the moat, not the model.**

**Q: "Who actually uses this — what's the wedge?"**
> The developer is the primary user; role presets also serve tech leads, PMs, product, and QA. The wedge is the drift loop — it hits a visceral, universal pain (the spec that lied) on day one.

**Q: "How hard is this to adopt? New integrations, new process?"**
> Near zero. Connectors are just the integrations your Claude Code already has, surfaced. We read your real repo, your real PRs, your real Jira and Confluence. No new process — the documentation writes itself out of the decisions you were already making.

**Q: "Is any of this real, or is it a mock?"**
> It's real. The loop you just saw closed live — the answer came from an actual phone, the spec healed in a real git commit, and the 'under the hood' trace is a real Claude Code run with real cost and steps. Nothing on that screen was faked.

**Q: "What's defensible here / what's the moat?"**
> Two things compounding: your team's **decision history** — which no general model can replicate because it's *yours* — and the **self-healing loop** that keeps generating it. The longer you use it, the more irreplaceable the memory becomes.
