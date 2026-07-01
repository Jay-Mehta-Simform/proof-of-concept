import { spawn } from "node:child_process";
import type { ZodType } from "zod";

/**
 * Headless Claude Code runner.
 *
 * Ported from the reference pattern (the-token-burners/claude-headless-demo).
 * Two hard-won rules baked in:
 *  1. The prompt is sent via STDIN, never as a trailing arg — `--allowedTools`
 *     and `--add-dir` are variadic and would otherwise swallow it.
 *  2. `--json-schema` does NOT reliably force schema-valid output, so we ask for
 *     JSON in the prompt, extract it tolerantly, validate with zod, and retry once.
 */

export interface RunOptions {
  prompt: string;
  systemPrompt?: string;
  /** Tool allow-list. Headless = no interactive approval, so be deliberate. */
  allowedTools?: string[];
  /** Directories the run may read (code clone, SoT repo). */
  addDirs?: string[];
  model?: string;
  cwd?: string;
  /** Hard ceiling so a runaway run can't hang the demo. */
  timeoutMs?: number;
}

export interface RunResult {
  result: string;
  sessionId?: string;
  costUsd?: number;
  numTurns?: number;
  durationMs: number;
  isError: boolean;
  raw: unknown;
}

/**
 * The model every run uses unless a call overrides it. Defaults to a cheap/fast
 * model — the demo verifies the loop *works*, not output quality. Override per
 * call via opts.model, or globally via CHRON_MODEL=haiku|sonnet|opus.
 */
export const DEFAULT_MODEL = process.env.CHRON_MODEL || "sonnet";

function buildArgs(opts: RunOptions): string[] {
  const args: string[] = ["--print", "--output-format", "json", "--permission-mode", "bypassPermissions"];
  const model = opts.model ?? DEFAULT_MODEL;
  if (model) args.push("--model", model);
  if (opts.systemPrompt) args.push("--append-system-prompt", opts.systemPrompt);
  // Variadic flags last-ish; their values never start with "-", so the parser
  // stops cleanly at the next flag. Prompt is NOT here — it goes on stdin.
  if (opts.allowedTools?.length) args.push("--allowedTools", ...opts.allowedTools);
  if (opts.addDirs?.length) args.push("--add-dir", ...opts.addDirs);
  return args;
}

export function runClaude(opts: RunOptions): Promise<RunResult> {
  const args = buildArgs(opts);
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const child = spawn("claude", args, {
      stdio: ["pipe", "pipe", "pipe"],
      cwd: opts.cwd ?? process.cwd(),
      env: process.env,
    });

    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`claude run timed out after ${opts.timeoutMs ?? 180_000}ms`));
    }, opts.timeoutMs ?? 180_000);

    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(new Error(`failed to spawn claude: ${err.message}`));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0 && !stdout) {
        return reject(new Error(`claude exited ${code}: ${stderr || "(no output)"}`));
      }
      try {
        const parsed = JSON.parse(stdout);
        resolve({
          result: parsed.result ?? "",
          sessionId: parsed.session_id,
          costUsd: parsed.total_cost_usd,
          numTurns: parsed.num_turns,
          durationMs: Date.now() - started,
          isError: Boolean(parsed.is_error),
          raw: parsed,
        });
      } catch {
        reject(new Error(`could not parse claude JSON envelope. raw:\n${stdout.slice(0, 2000)}`));
      }
    });

    child.stdin.write(opts.prompt);
    child.stdin.end();
  });
}

/**
 * Pull a JSON value out of the model's `result` text, tolerating prose,
 * ```json fences, and leading/trailing chatter.
 */
export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    /* fall through */
  }
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) {
    try {
      return JSON.parse(fence[1].trim());
    } catch {
      /* fall through */
    }
  }
  // Greedy first-brace..last-brace / first-bracket..last-bracket.
  for (const [open, close] of [["{", "}"], ["[", "]"]] as const) {
    const a = trimmed.indexOf(open);
    const b = trimmed.lastIndexOf(close);
    if (a !== -1 && b > a) {
      try {
        return JSON.parse(trimmed.slice(a, b + 1));
      } catch {
        /* fall through */
      }
    }
  }
  throw new Error(`no JSON found in result:\n${text.slice(0, 1000)}`);
}

export interface StructuredResult<T> extends RunResult {
  data: T;
  attempts: number;
}

/**
 * Run Claude and return data validated against a zod schema. The schema is
 * NOT passed to the CLI (unreliable) — we enforce it here and retry once with
 * a corrective instruction if the first output is unparseable/invalid.
 */
export async function runStructured<T>(
  opts: RunOptions,
  schema: ZodType<T>,
): Promise<StructuredResult<T>> {
  const jsonRule =
    "\n\nIMPORTANT: Respond with a SINGLE valid JSON value ONLY. No prose, no markdown, no code fences. If you cannot comply, still return JSON.";
  let lastErr = "";
  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt =
      attempt === 1
        ? opts.prompt + jsonRule
        : `${opts.prompt}${jsonRule}\n\nYour previous reply was rejected: ${lastErr}. Return ONLY the corrected JSON.`;
    const run = await runClaude({ ...opts, prompt });
    try {
      const parsed = schema.parse(extractJson(run.result));
      return { ...run, data: parsed, attempts: attempt };
    } catch (e) {
      lastErr = e instanceof Error ? e.message.slice(0, 300) : String(e);
    }
  }
  throw new Error(`structured run failed schema validation after 2 attempts: ${lastErr}`);
}
