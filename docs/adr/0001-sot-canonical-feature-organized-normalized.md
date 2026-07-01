# SoT is a normalized, feature-organized canonical form with one home per fact

The Source of Truth is organized **by feature/capability** (one behaviour doc per feature, drift and heals attach to its sections), and every behavioural fact has **exactly one canonical home** — nothing is stated in two places.

**Why:** A self-healing system that allowed a fact to live in two docs would silently reintroduce drift whenever the healer updated one copy and missed the other — it would manufacture the very problem it exists to solve. A single canonical home makes a heal provably complete.

**How we keep the invariant:** All incoming spec content (user uploads, Confluence imports, reverse-engineered-from-code) passes through an AI **intake/normalize** step that restructures it into the canonical feature-organized form and factors any fact overlapping an existing doc into a **cross-cutting** section that feature docs **cite** rather than restate. The user's raw input is preserved verbatim as provenance (surfaced under "under the hood"), but the canonical SoT the healer maintains is always the normalized version.

**Considered and rejected:**
- *Preserve the author's structure and index facts in place* — leaves duplicate facts across files; the healer would have to track and co-update every copy, which is the fragility we are trying to eliminate.
- *Normalize only on conflict* — leaves a half-normalized SoT, so the healer faces an unpredictable structure most of the time.

**Consequence:** The canonical SoT will not be byte-identical to what a user uploaded. This is an accepted cost; provenance is retained for trust.
