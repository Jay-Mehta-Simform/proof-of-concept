import { runStructured } from "./claude-runner";
import { MaintainerDecisionSchema, type MaintainerDecision, type Question, type AnswerOption } from "./types";
import { SOT_REPO } from "./paths";

/**
 * The core SoT-maintainer (ADR-0008). It is the ONLY thing that decides how the
 * SoT changes, for every module. Given a question, the human's chosen answer,
 * the module's optional hints, and read-only access to the SoT, it decides the
 * operation and produces the exact section markdown — but it does NOT write.
 * The core commits (author = the answering persona) so attribution and the
 * single capture pipeline stay intact.
 *
 * Modules are ignorant of SoT structure; the maintainer owns canonical
 * placement, one-fact-one-home, cross-cutting factoring, and supersession.
 */
const SYSTEM = `You are the Chronicles SoT-MAINTAINER — the single authority over the
Source of Truth (SoT), a set of markdown behaviour docs in the SoT directory.
You run AFTER a human answers a question raised by a detection module. The
module's suggestions are HINTS ONLY; you decide what actually changes.

You own SoT structure (the module does not):
- ONE FACT, ONE HOME: a behavioural fact lives in exactly one section. Never
  duplicate a fact across docs. Cross-cutting facts (session/token rules) live in
  a cross-cutting doc; feature docs reference them.
- Prefer editing an EXISTING section/doc over creating new ones. Locate the right
  home yourself by reading/grepping the SoT directory (filenames + headings).
- Keep the SoT's existing style and heading conventions.

Decide ONE operation based on the human's answer:
- 'heal'   : an existing fact changed → rewrite that section.
- 'add'    : a genuinely new fact with no home → add a new section (in the most
             appropriate existing doc when possible).
- 'remove' : a documented behaviour no longer holds → remove that section.
- 'none'   : the SoT should not change (the human rejected the change, or it was
             about implementation only).

Also decide fileActionItem: true when implementation work is needed (e.g. the
human said the code is a bug, or a vulnerability/compliance gap must be fixed) —
independent of the SoT op. An answer may both heal AND file an action item.

For 'heal'/'add', return newSection as the FULL markdown for that one section,
including its '##' heading line, and set anchor to that heading's slug (lowercase,
words joined by hyphens). For 'remove', set anchor to the section to delete.
Ground everything in the real SoT and the human's decision — never invent.`;

function answerText(option: AnswerOption | undefined, override?: string): string {
  const parts: string[] = [];
  if (option) parts.push(`Picked: "${option.label}"${option.disposition ? ` [disposition: ${option.disposition}]` : ""}`);
  if (override) parts.push(`Free-text note: "${override.trim()}"`);
  return parts.join("\n") || "(no option recorded)";
}

export async function decideSotChange(
  question: Question,
  option: AnswerOption | undefined,
  override: string | undefined,
  onPhase?: (p: string) => void,
): Promise<{ decision: MaintainerDecision; meta: { durationMs: number; costUsd?: number; attempts: number } }> {
  onPhase?.("SoT-maintainer reasoning over the answer");

  const hint = question.suggestion;
  const prompt =
    `A module ("${question.module}") raised this question and a human answered it.\n\n` +
    `QUESTION:\n${question.prompt}\n\n` +
    (question.detail ? `CONTEXT:\n${question.detail}\n\n` : "") +
    `EVIDENCE:\n${question.evidence}\n\n` +
    `HUMAN ANSWER:\n${answerText(option, override)}\n\n` +
    (hint?.targetHint ? `MODULE TARGET HINT (non-authoritative): ${hint.targetHint}\n` : "") +
    (hint?.proposedMarkdown ? `MODULE PROPOSED MARKDOWN (non-authoritative hint):\n${hint.proposedMarkdown}\n` : "") +
    `\nThe SoT docs are in the added directory — read them to locate the right home. ` +
    `Return your decision as JSON matching: { sotOp: 'heal'|'add'|'remove'|'none', docPath?, anchor?, ` +
    `newSection?, fileActionItem: boolean, actionItemTitle?, timelineSummary, rationale, commitMessage? }.`;

  const out = await runStructured(
    {
      prompt,
      systemPrompt: SYSTEM,
      allowedTools: ["Read", "Grep", "Glob"],
      addDirs: [SOT_REPO],
      cwd: SOT_REPO,
      timeoutMs: 180_000,
    },
    MaintainerDecisionSchema,
  );

  onPhase?.(out.data.sotOp === "none" ? "No SoT change" : `Decided: ${out.data.sotOp}`);
  return {
    decision: out.data,
    meta: { durationMs: out.durationMs, costUsd: out.costUsd, attempts: out.attempts },
  };
}
