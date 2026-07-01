# Module rulesets are module-owned and per-project customizable

Modules that check against a body of rules — Audit (security / debt / perf lenses), ComplianceCheck (HIPAA, SOC2, GDPR…), and any similar future module — own that **ruleset as their own configuration**, not derived from the SoT. The SoT may *vaguely* touch these areas, but too vaguely to rely on for precise checks. Each such module exposes its ruleset (and the requirements it enforces) as **per-project customizable** config, so a team can tune what the module enforces for their codebase.

**SoT relationship:** These modules use the SoT only as **optional context** (to ask "is this intended?"), never as the authority for their rules. Their authority is their own tunable ruleset. Consequently their outcomes are **mostly action items**; occasionally a check reveals the SoT *should* state a behaviour it is missing, which becomes an add/heal like any other question — decided by the core maintainer at answer time (see [[ADR-0008]]).

**Why:** Compliance and quality rulesets are mechanical, standard-specific, and large. Authoring them into the SoT would bloat it with content that isn't "how the product behaves," and would couple every standard update to a SoT edit. The SoT's vague mentions can't drive precise checks anyway. Keeping the ruleset in the module, and customizable per project, lets each team decide exactly what is enforced without touching the SoT.

**Consequence:** Audit and ComplianceCheck function with **no** compliance content in the SoT. The ruleset is edited through the module's **own Settings component** (consistent with the module-owned config split in [[ADR-0009]]). This is the concrete reason the "module config" half of that split exists — rulesets are its primary inhabitant.
