import { runStructured } from "./claude-runner";
import { NormalizeOutputSchema, type SoTDoc } from "./types";
import { SAMPLE_REPO } from "./paths";

const SYSTEM = `You build a project's Source of Truth (SoT): an exhaustive BEHAVIOUR
specification organised by feature. Hard rules:
- Organise by feature/capability (one doc per feature, e.g. authentication.md).
- ONE FACT, ONE HOME: never state a behavioural fact in two docs. Facts that
  several features depend on (session/token rules, rate limits) go in a single
  cross-cutting doc (e.g. cross-cutting/sessions.md); feature docs reference them
  by name instead of restating them.
- Prefer technical phrasing when it carries more detail (e.g. "refresh-token TTL
  is 15 minutes" over "users are logged out periodically").
- Use '##' for sections; each section states one cohesive behaviour.
- Only document behaviour actually present in the code.`;

/** Reverse-spec the sample repo into a normalized, canonical baseline. */
export async function reverseSpecBaseline(
  onPhase?: (p: string) => void,
): Promise<{ docs: SoTDoc[]; notes?: string; meta: { durationMs: number; costUsd?: number; attempts: number } }> {
  onPhase?.("Reading code & reverse-speccing behaviour");
  const out = await runStructured(
    {
      prompt:
        "Read the codebase in this project (start from README.md and src/). Produce the canonical " +
        "behaviour SoT as JSON: { docs: [{ path, title, markdown }], notes }. " +
        "Each doc's `markdown` is the full file content using '##' sections. Apply the one-fact-one-home rule.",
      systemPrompt: SYSTEM,
      allowedTools: ["Read", "Grep", "Glob"],
      addDirs: [SAMPLE_REPO],
      cwd: SAMPLE_REPO,
      timeoutMs: 180_000,
    },
    NormalizeOutputSchema,
  );
  onPhase?.(`Normalized into ${out.data.docs.length} doc(s)`);
  return {
    docs: out.data.docs,
    notes: out.data.notes,
    meta: { durationMs: out.durationMs, costUsd: out.costUsd, attempts: out.attempts },
  };
}
