# The SoT never auto-heals; every heal is driven by a human answer

The loop **never commits a SoT change without a human answer.** Every module always raises its finding as a **question in the inbox**, regardless of source. The human's answer drives the outcome — heal the SoT, file an action item, both, or accept-as-is. There is no autonomous commit path.

**What "autonomous maintenance" means here:** the system autonomously *detects* drift across many surfaces (modules), *drafts* the proposed resolution, *routes* it to the right owner, and *executes* the heal + Timeline entry + git commit the moment it is answered. Humans supply only the **decision** — which is where engineering attention is increasingly spent (what behaviour to support), not the mechanical maintenance.

**No confirm/notify step.** Because the change stems from the human's own answer, there is nothing extra to confirm or notify afterward. A single attributed **Timeline entry** — their decision plus the resulting SoT change — is the complete and sufficient record.

**Outcome of an answer:** either (a) the spec was stale → **heal the SoT**, or (b) the implementation/artifact is wrong → **file an action item**, leaving the SoT untouched. (An answer may do both, or neither.)

**Rejected:** auto-healing from an "authoritative" source without a human tap (breaks the rule that every SoT change is a human decision); confidence-threshold auto-heal; and apply-now-with-veto-window (both write unconfirmed intent into the SoT).
