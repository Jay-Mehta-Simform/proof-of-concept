import { readFileSync } from "node:fs";
import { load, mutate, id, now, personaByRole } from "./store";
import { ensureSotRepo, commitDocs } from "./sot-git";
import { reverseSpecBaseline } from "./normalize";
import { detectDrift } from "./intentdrift";
import { detectSpecMaintenance } from "./specmaintenance";
import { materializeQuestions, answerQuestion, type AnswerInput } from "./loop";
import { FIXTURES } from "./paths";
import type { Job, JobKind } from "./types";

function patchJob(jobId: string, patch: Partial<Job>, logLine?: string) {
  mutate((db) => {
    const j = db.jobs.find((x) => x.id === jobId);
    if (!j) return;
    Object.assign(j, patch);
    if (logLine) j.log.push(`[${new Date().toISOString().slice(11, 19)}] ${logLine}`);
  });
}

export function createJob(kind: JobKind): string {
  const jobId = id("job");
  mutate((db) => {
    const job: Job = {
      id: jobId,
      kind,
      state: "queued",
      phase: "queued",
      progress: 0,
      log: [],
      startedAt: now(),
    };
    db.jobs.push(job);
  });
  return jobId;
}

/** Fire-and-forget; progress is written to the store so the client can poll it. */
export function runOnboard(jobId: string): void {
  void (async () => {
    try {
      patchJob(jobId, { state: "running", phase: "Cloning", progress: 10 }, "onboarding started");
      await ensureSotRepo();
      patchJob(jobId, { phase: "Reverse-speccing", progress: 35 }, "reading code via headless Claude");
      const { docs, notes, meta } = await reverseSpecBaseline((p) => patchJob(jobId, { phase: p }, p));
      patchJob(
        jobId,
        { phase: "Committing baseline", progress: 80 },
        `reverse-spec done in ${(meta.durationMs / 1000).toFixed(1)}s ($${(meta.costUsd ?? 0).toFixed(4)}), ${docs.length} doc(s)`,
      );
      const pm = personaByRole(load(), "PM")!;
      const sha = await commitDocs(docs, pm, "baseline: reverse-specced from code (no prior spec found)");
      mutate((db) => {
        db.onboarded = true;
      });
      patchJob(
        jobId,
        { state: "done", phase: "Baseline committed", progress: 100, finishedAt: now() },
        `committed baseline ${sha.slice(0, 7)} by ${pm.name}${notes ? ` · notes: ${notes}` : ""}`,
      );
    } catch (e) {
      patchJob(jobId, { state: "failed", error: String(e), finishedAt: now() }, `FAILED: ${e}`);
    }
  })();
}

function parseAuthorEmail(diff: string): string | undefined {
  return diff.match(/Author:.*<([^>]+)>/)?.[1];
}

export function runDetect(jobId: string, diffFile: string): void {
  void (async () => {
    try {
      patchJob(jobId, { state: "running", phase: "Loading PR diff", progress: 10 }, `target: ${diffFile}`);
      const diff = readFileSync(`${FIXTURES}/${diffFile}`, "utf8");
      patchJob(jobId, { phase: "Running IntentDrift", progress: 35 }, "comparing diff against SoT via headless Claude");
      const { questions, meta } = await detectDrift(diff, (p) => patchJob(jobId, { phase: p }, p));
      patchJob(
        jobId,
        { phase: "Materializing", progress: 80 },
        `intentdrift done in ${(meta.durationMs / 1000).toFixed(1)}s ($${(meta.costUsd ?? 0).toFixed(4)}), ${questions.length} question(s)`,
      );
      if (questions.length === 0) {
        patchJob(jobId, { state: "done", phase: "No drift", progress: 100, finishedAt: now() }, "no drift detected");
        return;
      }
      const author = parseAuthorEmail(diff);
      const refId = mutate((db) => {
        const made = materializeQuestions(
          db,
          questions.map((q) => ({ ...q, ownerHint: q.ownerHint ?? author })),
          "intentdrift",
        );
        return made[0]?.item.id;
      });
      patchJob(
        jobId,
        { state: "done", phase: `${questions.length} question(s) routed`, progress: 100, refId, finishedAt: now() },
        `${questions.length} drift question(s) routed`,
      );
    } catch (e) {
      patchJob(jobId, { state: "failed", error: String(e), finishedAt: now() }, `FAILED: ${e}`);
    }
  })();
}

export function runSpec(jobId: string): void {
  void (async () => {
    try {
      patchJob(jobId, { state: "running", phase: "Running SpecMaintenance", progress: 25 }, "scanning external decisions via headless Claude");
      const { questions, meta } = await detectSpecMaintenance((p) => patchJob(jobId, { phase: p }, p));
      patchJob(
        jobId,
        { phase: "Materializing", progress: 80 },
        `specmaintenance done in ${(meta.durationMs / 1000).toFixed(1)}s ($${(meta.costUsd ?? 0).toFixed(4)}), ${questions.length} question(s)`,
      );
      if (questions.length === 0) {
        patchJob(jobId, { state: "done", phase: "Nothing new", progress: 100, finishedAt: now() }, "nothing new found");
        return;
      }
      const refId = mutate((db) => materializeQuestions(db, questions, "specmaintenance")[0]?.item.id);
      patchJob(
        jobId,
        { state: "done", phase: `${questions.length} question(s) routed`, progress: 100, refId, finishedAt: now() },
        `${questions.length} spec question(s) routed`,
      );
    } catch (e) {
      patchJob(jobId, { state: "failed", error: String(e), finishedAt: now() }, `FAILED: ${e}`);
    }
  })();
}

/** Answering now triggers an AI step (the maintainer), so it runs as a job too. */
export function runAnswer(jobId: string, input: AnswerInput): void {
  void (async () => {
    try {
      patchJob(jobId, { state: "running", phase: "Capturing answer", progress: 20 }, "answer received");
      // answerQuestion is async (the maintainer is a ~30s Claude run), so we run
      // it against a freshly-loaded db and persist its data afterwards. We copy
      // only the data collections back — never `jobs` — so the phase updates the
      // maintainer emits during the run aren't reverted. Safe because the demo is
      // single-user and one job runs at a time.
      const db = load();
      const outcome = await answerQuestion(db, input, (p) => patchJob(jobId, { phase: p, progress: 60 }, p));
      mutate((cur) => {
        cur.items = db.items;
        cur.questions = db.questions;
        cur.timeline = db.timeline;
        cur.actionItems = db.actionItems;
        cur.onboarded = db.onboarded;
      });
      patchJob(
        jobId,
        { state: "done", phase: outcome.message, progress: 100, refId: outcome.timelineEntryId, finishedAt: now() },
        outcome.message,
      );
    } catch (e) {
      patchJob(jobId, { state: "failed", error: String(e), finishedAt: now() }, `FAILED: ${e}`);
    }
  })();
}
