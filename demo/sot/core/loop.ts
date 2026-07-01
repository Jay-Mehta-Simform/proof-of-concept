import { id, now, personaByEmail, personaByRole } from "./store";
import { healSection, removeSectionAndCommit } from "./sot-git";
import { decideSotChange } from "./maintainer";
import type {
  AnswerOption,
  DB,
  Item,
  ModuleQuestionDraft,
  Question,
  TimelineEntry,
} from "./types";

/**
 * Turn a module's composed question drafts into routed Items + Questions.
 * Routing (ADR-0009): match the module's owner hint against the persona
 * directory; fall back to the project owner (PM). The module composes the
 * question + options; the core only stores, routes, and (on answer) disposes.
 */
export function materializeQuestions(
  db: DB,
  drafts: ModuleQuestionDraft[],
  moduleKey: string,
): { item: Item; question: Question }[] {
  return drafts.map((draft) => {
    const owner = personaByEmail(db, draft.ownerHint) ?? personaByRole(db, "PM");

    const options: AnswerOption[] = draft.options.map((o) => ({
      id: id("opt"),
      label: o.label,
      disposition: o.disposition,
    }));

    const item: Item = {
      id: id("i"),
      module: moduleKey,
      tier: "needs-you",
      ownerPersonaId: owner?.id,
      headline: draft.questionText,
      questionId: "",
      state: "open",
      createdAt: now(),
      routedTo: owner ? [owner.id] : [],
    };

    const question: Question = {
      id: id("q"),
      itemId: item.id,
      module: moduleKey,
      prompt: draft.questionText,
      detail: draft.detail,
      evidence: draft.evidence,
      options,
      suggestion: draft.suggestion,
      state: "open",
      createdAt: now(),
    };
    item.questionId = question.id;

    db.items.push(item);
    db.questions.push(question);
    return { item, question };
  });
}

export interface AnswerInput {
  questionId: string;
  optionId?: string;
  /** free-text answer the human supplies instead of / alongside an option */
  overrideText?: string;
  answeringPersonaId: string;
}

export interface AnswerOutcome {
  sotOp: string;
  commitSha?: string;
  actionItemKey?: string;
  timelineEntryId?: string;
  message: string;
}

/**
 * Capture the human's answer and let the core SoT-MAINTAINER decide and execute
 * any SoT change (ADR-0008). Modules never write the SoT; this is the single
 * write path. `not-relevant` short-circuits to a dismiss (no maintainer, no
 * record). There is no auto-close of other questions.
 */
export async function answerQuestion(
  db: DB,
  input: AnswerInput,
  onPhase?: (p: string) => void,
): Promise<AnswerOutcome> {
  const q = db.questions.find((x) => x.id === input.questionId);
  if (!q) throw new Error("question not found");
  if (q.state !== "open") throw new Error("question already resolved");
  const option = input.optionId ? q.options.find((o) => o.id === input.optionId) : undefined;
  if (input.optionId && !option) throw new Error("option not found");
  if (!option && !input.overrideText) throw new Error("an option or a free-text answer is required");
  const item = db.items.find((i) => i.id === q.itemId)!;
  const persona = db.personas.find((p) => p.id === input.answeringPersonaId);
  if (!persona) throw new Error("answering persona not found");

  // not-relevant == dismiss: false positive, record nothing (a log note only).
  if (option?.disposition === "not-relevant") {
    q.state = "dismissed";
    item.state = "dismissed";
    item.resolvedAt = now();
    return { sotOp: "none", message: "Dismissed · nothing recorded (not relevant)" };
  }

  // The core maintainer decides what/where/how the SoT changes — not the module.
  const { decision } = await decideSotChange(q, option, input.overrideText, onPhase);

  const outcome: AnswerOutcome = { sotOp: decision.sotOp, message: "" };
  const entry: TimelineEntry = {
    id: id("t"),
    personaId: persona.id,
    decidedAt: now(),
    summary: decision.timelineSummary,
    why: `${decision.rationale} (decided by ${persona.name})`,
    sourceItemId: item.id,
    docPath: decision.docPath,
    anchor: decision.anchor,
  };

  const msgParts: string[] = [];
  const commitMessage =
    decision.commitMessage || `${decision.sotOp}(${decision.docPath ?? "sot"}#${decision.anchor ?? ""})`;

  if ((decision.sotOp === "heal" || decision.sotOp === "add") && decision.docPath && decision.anchor && decision.newSection) {
    const sha = await healSection(decision.docPath, decision.anchor, decision.newSection, persona, commitMessage);
    entry.commitSha = sha.slice(0, 7);
    entry.supersedesEntryId = priorEntryForSection(db, decision.docPath, decision.anchor)?.id;
    outcome.commitSha = entry.commitSha;
    msgParts.push(
      `SoT ${decision.sotOp === "add" ? "extended" : "healed"} → commit ${entry.commitSha}` +
        (entry.supersedesEntryId ? " (supersedes a prior decision)" : ""),
    );
  } else if (decision.sotOp === "remove" && decision.docPath && decision.anchor) {
    const sha = await removeSectionAndCommit(decision.docPath, decision.anchor, persona, commitMessage);
    if (sha) {
      entry.commitSha = sha.slice(0, 7);
      outcome.commitSha = entry.commitSha;
      msgParts.push(`SoT section removed → commit ${entry.commitSha}`);
    }
  }

  if (decision.fileActionItem) {
    const key = `CHRON-${100 + db.actionItems.length + 1}`;
    const ai = { id: id("ai"), itemId: item.id, externalKey: key, system: "jira", createdAt: now() };
    db.actionItems.push(ai);
    entry.actionItemId = ai.id;
    outcome.actionItemKey = key;
    msgParts.push(`action item filed → ${key} (mock)`);
  }

  if (msgParts.length === 0) msgParts.push("Decision recorded; SoT unchanged.");

  db.timeline.push(entry);
  outcome.timelineEntryId = entry.id;
  outcome.message = msgParts.join(" · ");

  item.state = "resolved";
  item.resolvedAt = now();
  q.state = "answered";
  return outcome;
}

function priorEntryForSection(db: DB, docPath: string, anchor: string): TimelineEntry | undefined {
  return [...db.timeline]
    .reverse()
    .find((e) => e.commitSha && e.docPath === docPath && e.anchor === anchor);
}
