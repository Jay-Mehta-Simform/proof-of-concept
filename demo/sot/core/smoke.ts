import { z } from "zod";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { runStructured } from "./claude-runner";

// Minimal end-to-end check of the headless-Claude integration: point it at the
// fixture repo and ask it to reverse-spec one file into structured JSON.
const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../fixtures/sample-repo");

const Schema = z.object({
  feature: z.string(),
  behaviours: z.array(
    z.object({
      statement: z.string(),
      kind: z.enum(["behaviour", "technical"]),
      evidence: z.string(),
    }),
  ),
});

const t0 = Date.now();
console.log("→ running headless Claude against", repo);
const out = await runStructured(
  {
    prompt:
      "Read src/auth/refreshToken.ts in the project and extract its behavioural specification. " +
      "Return JSON: { feature: string, behaviours: [{ statement, kind: 'behaviour'|'technical', evidence }] }. " +
      "`evidence` is the code line(s) the statement is grounded in.",
    systemPrompt:
      "You are a precise reverse-spec engine. Extract only behaviour that is actually in the code.",
    allowedTools: ["Read", "Grep", "Glob"],
    addDirs: [repo],
    cwd: repo,
    timeoutMs: 120_000,
  },
  Schema,
);

console.log(`✓ valid JSON in ${out.attempts} attempt(s), ${(out.durationMs / 1000).toFixed(1)}s, $${(out.costUsd ?? 0).toFixed(4)}, ${out.numTurns} turns`);
console.log(JSON.stringify(out.data, null, 2));
console.log("\nTook (wall):", ((Date.now() - t0) / 1000).toFixed(1), "s");
