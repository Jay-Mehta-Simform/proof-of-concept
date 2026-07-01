# Every SoT change flows through one capture pipeline

There is exactly one write path to the SoT. Whether a change is **healed** (from an answered drift question), **authored** (a human proactively writing/editing a behaviour), or **baselined** (onboarding), it flows through the same steps:

1. **Normalize** the content into the canonical feature-organized form, factoring overlaps into cross-cutting sections + citations (ADR-0001).
2. **Commit** to the SoT git repo — author = the acting persona, message = the rationale.
3. **Write an attributed Timeline entry** — the who/why, linked to the commit SHA (and to the source question, if any).

**Why:** A single write path is what makes "every change has a who/why" and "one fact, one home" hold *uniformly* — there is no side door that could bypass normalization or skip the decision memory. Proactive authoring is not a lesser path: the SoT is normally authored as an input to development, so authoring and healing deserve identical treatment.

**Rejected:** a lightweight authoring path that commits without a Timeline entry — it would leave some SoT changes discoverable only via git, splitting the decision memory.

**Heal target:** a heal always edits the fact's **canonical home**, even when the finding surfaced through a feature doc that merely cites it — otherwise the citation and the fact would diverge.
