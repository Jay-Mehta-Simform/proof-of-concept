# The self-healing loop is module-agnostic; sources of drift are pluggable modules

The machinery that heals the SoT — take a finding, determine the true intended behaviour, heal the SoT or raise an implementation correction, record an attributed decision — is **shared core** and knows nothing about where a finding came from. The *sources* of drift (code, issue trackers, chat, meeting transcripts, audit rules, …) are **Modules**: plug-n-play detectors that the user can add to. Every module feeds the same loop through one contract.

**Why:** The set of places intent can change without the SoT noticing is open-ended and team-specific. Hardcoding sources would cap the product at whatever we anticipated. Making detection pluggable while keeping the heal/route/record loop fixed means new surfaces become new modules, not new core work — and it keeps the hackathon MVP focused on getting one loop genuinely right rather than many integrations shallowly.

**Consequence:** A module is judged only on the quality of the findings it emits; the loop's correctness is independent of any module. The MVP demonstrates the loop with one module (IntentDrift over code) but the loop is not allowed to assume that source.

**Bidirectional check:** Because a module uses the SoT as its baseline, a finding can resolve as *spec-stale* (heal the SoT) or *implementation-wrong* (the SoT stands; the code must change). The loop must support both outcomes from the same contract.
