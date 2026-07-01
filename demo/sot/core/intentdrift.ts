import { runStructured } from "./claude-runner";
import { z } from "zod";
import { ModuleQuestionDraftSchema, type ModuleQuestionDraft } from "./types";
import { SOT_REPO } from "./paths";

/**
 * IntentDrift module. It detects behavioural drift between a code change and the
 * SoT, and emits QUESTIONS (ADR-0007). It reads the SoT only as a baseline to
 * ground its questions — it does NOT decide how the SoT heals. It may attach a
 * non-authoritative `suggestion` (a likely target + proposed markdown) as a hint
 * for the core maintainer.
 */
const SYSTEM = `You are the IntentDrift module. You watch CODE changes. You are given a PR
diff and read-only access to the project's Source of Truth (SoT) — markdown
behaviour docs in the SoT directory.

Your job is ONLY to detect drift and FRAME QUESTIONS — you never edit the SoT.
1. Reverse-spec the behavioural change in the diff (what does the code now do
   that it didn't before?).
2. Read/grep the SoT to find whether it states something the change contradicts.
3. For each genuine drift, compose ONE question for a human in plain domain
   language, with answer options the human can pick. Phrase options naturally and
   tag each with an optional disposition: 'confirm-change' (the new behaviour is
   intended), 'reject-change' (the code is wrong / a bug), 'needs-action' (work is
   needed), or 'not-relevant' (false positive / out of scope).
4. You MAY include a non-authoritative 'suggestion' { targetHint, proposedMarkdown }
   to help the maintainer, and an 'ownerHint' (the change author's email if known).

If there is no real drift, return an empty questions array. Ground every claim in
the actual diff and SoT — never invent.`;

const OutSchema = z.object({
  questions: z.array(ModuleQuestionDraftSchema),
});

export async function detectDrift(
  prDiff: string,
  onPhase?: (p: string) => void,
): Promise<{ questions: ModuleQuestionDraft[]; meta: { durationMs: number; costUsd?: number; attempts: number } }> {
  onPhase?.("Reverse-speccing the PR diff");
  const out = await runStructured(
    {
      prompt:
        "Here is the PR diff:\n\n```diff\n" +
        prDiff +
        "\n```\n\nThe SoT markdown docs are in the added directory. Read them to find what the change " +
        "contradicts, then return JSON: { questions: [ { questionText, detail?, evidence, options: " +
        "[{ label, disposition? }], suggestion?: { targetHint?, proposedMarkdown? }, ownerHint? } ] }. " +
        "Return an empty array if there is no real drift.",
      systemPrompt: SYSTEM,
      allowedTools: ["Read", "Grep", "Glob"],
      addDirs: [SOT_REPO],
      cwd: SOT_REPO,
      timeoutMs: 180_000,
    },
    OutSchema,
  );
  onPhase?.(out.data.questions.length ? `${out.data.questions.length} question(s)` : "No drift");
  return {
    questions: out.data.questions,
    meta: { durationMs: out.durationMs, costUsd: out.costUsd, attempts: out.attempts },
  };
}
