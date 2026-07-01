import { readFileSync } from "node:fs";
import { runStructured } from "./claude-runner";
import { z } from "zod";
import { ModuleQuestionDraftSchema, type ModuleQuestionDraft } from "./types";
import { SOT_REPO, FIXTURES } from "./paths";

/**
 * SpecMaintenance module. It watches an EXTERNAL decision surface (here a Jira
 * export fixture; in the product, Jira/Confluence/Slack via MCP) for decisions
 * that either have no home in the SoT (additions) or contradict it (drift), and
 * emits QUESTIONS (ADR-0007). Like every module it never edits the SoT — the
 * core maintainer decides add vs heal at answer time (ADR-0008).
 */
const SYSTEM = `You are the SpecMaintenance module. You watch external decision surfaces
(issue trackers, wikis) for product decisions that the Source of Truth (SoT) has
not absorbed. You are given a dump of decisions and read-only access to the SoT —
markdown behaviour docs in the SoT directory.

Your job is ONLY to detect and FRAME QUESTIONS — you never edit the SoT.
For each accepted decision, read/grep the SoT and determine:
- ADDITION: the decision describes a behaviour with no home in the SoT yet.
- DRIFT: the decision contradicts a fact the SoT currently states.
Then compose ONE question per such decision, in plain domain language, with answer
options the human can pick. Tag each option with an optional disposition:
'confirm-change' (adopt/heal the SoT to match the decision), 'reject-change'
(don't change the SoT), 'needs-action' (work is needed first), 'not-relevant'
(already covered / out of scope).
You MAY include a non-authoritative 'suggestion' { targetHint, proposedMarkdown }
and an 'ownerHint' (use the decision's decidedBy email). Cite the decision key in
the evidence. If a decision is already fully reflected in the SoT, skip it.`;

const OutSchema = z.object({
  questions: z.array(ModuleQuestionDraftSchema),
});

export async function detectSpecMaintenance(
  onPhase?: (p: string) => void,
): Promise<{ questions: ModuleQuestionDraft[]; meta: { durationMs: number; costUsd?: number; attempts: number } }> {
  onPhase?.("Reading external decisions");
  const exportJson = readFileSync(`${FIXTURES}/jira-export.json`, "utf8");
  const out = await runStructured(
    {
      prompt:
        "Here is the external decision export (JSON):\n\n```json\n" +
        exportJson +
        "\n```\n\nThe SoT markdown docs are in the added directory. For each accepted decision, decide if it " +
        "is an ADDITION (no SoT home) or DRIFT (contradicts the SoT), then return JSON: " +
        "{ questions: [ { questionText, detail?, evidence, options: [{ label, disposition? }], " +
        "suggestion?: { targetHint?, proposedMarkdown? }, ownerHint? } ] }. Skip decisions already reflected in the SoT.",
      systemPrompt: SYSTEM,
      allowedTools: ["Read", "Grep", "Glob"],
      addDirs: [SOT_REPO],
      cwd: SOT_REPO,
      timeoutMs: 180_000,
    },
    OutSchema,
  );
  onPhase?.(out.data.questions.length ? `${out.data.questions.length} question(s)` : "Nothing new");
  return {
    questions: out.data.questions,
    meta: { durationMs: out.durationMs, costUsd: out.costUsd, attempts: out.attempts },
  };
}
