# Module anatomy: packaged, configured, versioned, observable

A module is a build-time package with three parts:

- **Manifest** — identity (id, name, watched surface, description), the **declared config schema** + defaults, the **supported triggers** (manual only for now; event/scheduled are future scope), and the **engine versions** it ships.
- **Engine** — `run(ctx) → Question[]`. `ctx` provides a **read-only clone path of the SoT** (the engine greps/reads it if it uses the SoT as a baseline), the **resolved config** (including the standard operational knobs below), the **scoped input** for this run, and **host services** (the persona directory for resolving an owner hint, a logger). A run is **manual, scoped, and stateless** (see [[ADR-0005]]) and produces zero or more questions.
- **UI components** (optional) — the module's own React components that the host mounts in designated slots: a **Settings** panel for its domain-specific config, and a run-detail / observability view. Business logic and presentation for anything module-specific stay inside the module; the core just hosts it.

**Config split.** The core owns a small fixed set of **standard operational knobs** it renders generically for every module — `enabled`, **AI model**, **effort level**, **engine version**, **trigger** — because the core's run machinery needs them. Everything **domain-specific** (prompts, which Jira project, surface connection details) is declared in the manifest and rendered by the module's **own Settings component**.

**Versioning.** An engine version (e.g. IntentDrift v1 → v2) is selected via the standard `engine version` knob; the versions are distinct implementations shipped inside the package, swapped **manually** from config. No automatic upgrade.

**Routing.** The module supplies an **owner hint**; the core matches it against the persona directory and applies a uniform **fallback chain** (change author → section owner → project owner), and **ages/escalates** unanswered questions along it. The inbox UI must also let a human **reassign a question's owner manually**.

**Observability.** Each run is recorded: status, start/end + duration, the model + effort + engine version used, the scoped input, the number of questions produced, cost, and the raw engine log. The core surfaces this as **per-module run history**. This is a loose requirement — if a real record is not feasible in time it may be shown statically. **Analytics over time** (drift rate, accept/reject ratios, findings per run) is **future scope**, built only if time permits.

**Why:** A uniform operational surface (model/effort/version/runs/observability) lets the host manage and diagnose any module without knowing what it does, while module-owned config components keep the host ignorant of domain specifics — the two halves of "plug-n-play black box." Manual triggers and stateless runs keep the foundational loop simple and predictable.

**Consequence:** The host can render settings, run a module, and show its run history for a module it knows nothing about. Adding richer triggers or analytics later extends this contract rather than reshaping it.
