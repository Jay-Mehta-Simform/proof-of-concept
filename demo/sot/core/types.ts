import { z } from "zod";

/** ---------- AI output schemas (validated client-side) ---------- */

// One canonical behaviour doc the normalize/reverse-spec step produces.
export const SoTDocSchema = z.object({
  path: z.string().describe("e.g. authentication.md or cross-cutting/sessions.md"),
  title: z.string(),
  markdown: z.string().describe("full canonical markdown, heading-delimited sections"),
});
export const NormalizeOutputSchema = z.object({
  docs: z.array(SoTDocSchema).min(1),
  notes: z.string().optional(),
});
export type SoTDoc = z.infer<typeof SoTDocSchema>;

/**
 * A coarse disposition hint a module may attach to an option. It is ONLY a
 * signal for the core SoT-maintainer — never a hardcoded effect (see ADR-0008).
 */
export const DispositionSchema = z.enum([
  "confirm-change",
  "reject-change",
  "not-relevant",
  "needs-action",
]);
export type Disposition = z.infer<typeof DispositionSchema>;

// An answer option, authored by the module in its own domain language.
export const ModuleOptionSchema = z.object({
  label: z.string().describe("human-facing choice, in the module's domain language"),
  disposition: DispositionSchema.optional().describe("optional hint for the core maintainer"),
});

/**
 * What a module emits — a fully composed QUESTION plus assets. The module never
 * writes or composes the SoT change; `suggestion` is a non-authoritative hint
 * the core maintainer may use or ignore (see ADR-0007, ADR-0008).
 */
export const ModuleQuestionDraftSchema = z.object({
  questionText: z.string().describe("the question to ask, in plain domain language"),
  detail: z.string().optional().describe("short rationale / context for the human"),
  evidence: z.string().describe("the grounding — a citation, snippet, or diff hunk"),
  options: z.array(ModuleOptionSchema).min(2).describe("the choices the human can pick"),
  suggestion: z
    .object({
      targetHint: z.string().optional().describe("where in the SoT a change might land, if known"),
      proposedMarkdown: z.string().optional().describe("a suggested SoT section, if any — a hint only"),
    })
    .optional(),
  ownerHint: z.string().optional().describe("email/name of the most relevant person to answer"),
});
export type ModuleQuestionDraft = z.infer<typeof ModuleQuestionDraftSchema>;

/**
 * What the core SoT-maintainer returns on answer capture. The maintainer — not
 * the module — decides whether the SoT changes and what/where/how. It is
 * read-only on the SoT; the core performs the write so attribution stays in the
 * capture pipeline (see ADR-0008).
 */
export const MaintainerDecisionSchema = z.object({
  sotOp: z.enum(["heal", "add", "remove", "none"]).describe("the operation on the SoT, if any"),
  docPath: z.string().optional().describe("canonical doc the change lands in (heal/add/remove)"),
  anchor: z.string().optional().describe("section heading slug (existing for heal/remove; new for add)"),
  newSection: z
    .string()
    .optional()
    .describe("full '##'-section markdown to write (heal/add). Omit for remove/none."),
  fileActionItem: z.boolean().describe("true if implementation work should be filed as a ticket"),
  actionItemTitle: z.string().optional().describe("ticket title if fileActionItem"),
  timelineSummary: z.string().describe("one line: what was decided and what changed"),
  rationale: z.string().describe("why the maintainer chose this operation"),
  commitMessage: z.string().optional().describe("git commit subject if the SoT changed"),
});
export type MaintainerDecision = z.infer<typeof MaintainerDecisionSchema>;

/** ---------- Stored domain entities (plain) ---------- */

export interface AnswerOption {
  id: string;
  label: string;
  disposition?: Disposition;
}

export interface ModuleSuggestion {
  targetHint?: string;
  proposedMarkdown?: string;
}

export interface Persona {
  id: string;
  name: string;
  email: string;
  rolePreset: string;
}

export interface Item {
  id: string;
  module: string;
  tier: "blocking" | "needs-you" | "fyi";
  ownerPersonaId?: string;
  headline: string;
  questionId: string;
  state: "open" | "resolved" | "dismissed";
  createdAt: string;
  resolvedAt?: string;
  /** routing escalation bookkeeping */
  routedTo: string[];
}

export interface Question {
  id: string;
  itemId: string;
  module: string;
  prompt: string;
  detail?: string;
  evidence: string;
  options: AnswerOption[];
  /** the module's non-authoritative hints to the core maintainer */
  suggestion?: ModuleSuggestion;
  state: "open" | "answered" | "dismissed";
  createdAt: string;
}

export interface TimelineEntry {
  id: string;
  personaId: string;
  decidedAt: string;
  summary: string;
  why: string;
  commitSha?: string;
  actionItemId?: string;
  supersedesEntryId?: string;
  sourceItemId?: string;
  /** the SoT section this decision touched (enables supersession) */
  docPath?: string;
  anchor?: string;
}

export interface ActionItem {
  id: string;
  itemId: string;
  externalKey: string;
  system: string;
  createdAt: string;
}

export type JobKind = "onboard" | "detect" | "spec" | "answer";
export interface Job {
  id: string;
  kind: JobKind;
  state: "queued" | "running" | "done" | "failed";
  phase: string;
  progress: number;
  refId?: string;
  error?: string;
  log: string[];
  startedAt: string;
  finishedAt?: string;
}

export interface DB {
  personas: Persona[];
  items: Item[];
  questions: Question[];
  timeline: TimelineEntry[];
  actionItems: ActionItem[];
  jobs: Job[];
  onboarded: boolean;
}
