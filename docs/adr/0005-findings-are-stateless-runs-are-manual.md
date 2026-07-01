# Findings are stateless; module runs are manually triggered against a scoped target

Module runs are **manually triggered** against a chosen target (e.g. "run IntentDrift on PR #123"), not continuous or scheduled. Each run raises whatever it finds with **no memory** of prior handling — a finding that was previously dismissed or ticketed is re-raised fresh, with no inline history and no suppression.

**Why this doesn't break "quiet by default":** because runs are deliberate and scoped, re-seeing a target's findings is the *expected* result of re-running it, not an unsolicited flood. Suppression memory (fingerprinting resolved findings, polling ticket state via MCP) is real complexity that buys little when the human chose to re-run. For the hackathon this is the right trade.

**The coupling to record:** this choice depends on runs being manual and scoped. If runs ever become **continuous or scheduled**, stateless re-raising would refill the inbox every cycle and "quiet by default" would break — at that point this decision must be revisited (add resolution-fingerprint suppression).

**Rejected (for now):** remembering resolutions to suppress/link re-raised findings, and showing prior-resolution context inline. Both were judged not worth the complexity while runs are manual.
