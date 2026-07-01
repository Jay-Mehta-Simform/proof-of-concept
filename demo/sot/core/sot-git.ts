import { simpleGit, type SimpleGit } from "simple-git";
import { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { SOT_REPO } from "./paths";
import type { Persona, SoTDoc } from "./types";

function git(): SimpleGit {
  return simpleGit({ baseDir: SOT_REPO });
}

export async function ensureSotRepo(): Promise<void> {
  if (!existsSync(SOT_REPO)) mkdirSync(SOT_REPO, { recursive: true });
  const g = git();
  if (!existsSync(resolve(SOT_REPO, ".git"))) {
    await g.init();
    // a neutral committer identity; per-commit author is set explicitly
    await g.addConfig("user.name", "Chronicles");
    await g.addConfig("user.email", "bot@chronicles.local");
  }
}

export function slugify(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/** List all markdown docs with their title (first `#` heading). */
export function listDocs(): { path: string; title: string }[] {
  if (!existsSync(SOT_REPO)) return [];
  const out: { path: string; title: string }[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      if (name === ".git") continue;
      const full = resolve(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith(".md")) {
        const rel = relative(SOT_REPO, full);
        const body = readFileSync(full, "utf8");
        const m = body.match(/^#\s+(.+)$/m);
        out.push({ path: rel, title: m ? m[1].trim() : rel });
      }
    }
  };
  walk(SOT_REPO);
  return out.sort((a, b) => a.path.localeCompare(b.path));
}

export function readDoc(path: string): string | undefined {
  const full = resolve(SOT_REPO, path);
  return existsSync(full) ? readFileSync(full, "utf8") : undefined;
}

/**
 * Replace a `##`-level section identified by its heading slug with new markdown
 * (which must include its own heading line). Appends if not found.
 */
export function replaceSection(docMarkdown: string, anchor: string, newSection: string): string {
  const lines = docMarkdown.split("\n");
  let start = -1;
  let level = 0;
  for (let i = 0; i < lines.length; i++) {
    const h = lines[i].match(/^(#{1,6})\s+(.+)$/);
    if (h && slugify(h[2].trim()) === anchor) {
      start = i;
      level = h[1].length;
      break;
    }
  }
  if (start === -1) {
    return docMarkdown.trimEnd() + "\n\n" + newSection.trim() + "\n";
  }
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const h = lines[i].match(/^(#{1,6})\s+/);
    if (h && h[1].length <= level) {
      end = i;
      break;
    }
  }
  const before = lines.slice(0, start).join("\n").replace(/\s+$/, "");
  const after = lines.slice(end).join("\n").replace(/^\s+/, "");
  return [before, newSection.trim(), after].filter(Boolean).join("\n\n") + "\n";
}

async function commitAs(persona: Persona, message: string): Promise<string> {
  const g = git();
  await g.add(".");
  await g.commit(message, undefined, {
    "--author": `${persona.name} <${persona.email}>`,
  });
  return (await g.revparse(["HEAD"])).trim();
}

/** Write a set of docs (used by onboarding baseline) and commit once. */
export async function commitDocs(docs: SoTDoc[], persona: Persona, message: string): Promise<string> {
  await ensureSotRepo();
  for (const d of docs) {
    const full = resolve(SOT_REPO, d.path);
    mkdirSync(dirname(full), { recursive: true });
    const content = d.markdown.trim().startsWith("#")
      ? d.markdown.trim() + "\n"
      : `# ${d.title}\n\n${d.markdown.trim()}\n`;
    writeFileSync(full, content);
  }
  return commitAs(persona, message);
}

/** Heal/add: replace one section (or append it if absent) in one doc and commit. */
export async function healSection(
  docPath: string,
  anchor: string,
  newSection: string,
  persona: Persona,
  message: string,
): Promise<string> {
  await ensureSotRepo();
  const titleGuess = docPath.replace(/\.md$/, "").replace(/[\/-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const current = readDoc(docPath) ?? `# ${titleGuess}\n`;
  const updated = replaceSection(current, anchor, newSection);
  const full = resolve(SOT_REPO, docPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, updated);
  return commitAs(persona, message);
}

/** Remove the section identified by its heading slug from one doc, and commit. */
export function removeSection(docMarkdown: string, anchor: string): string {
  const lines = docMarkdown.split("\n");
  let start = -1;
  let level = 0;
  for (let i = 0; i < lines.length; i++) {
    const h = lines[i].match(/^(#{1,6})\s+(.+)$/);
    if (h && slugify(h[2].trim()) === anchor) {
      start = i;
      level = h[1].length;
      break;
    }
  }
  if (start === -1) return docMarkdown; // nothing to remove
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const h = lines[i].match(/^(#{1,6})\s+/);
    if (h && h[1].length <= level) {
      end = i;
      break;
    }
  }
  const before = lines.slice(0, start).join("\n").replace(/\s+$/, "");
  const after = lines.slice(end).join("\n").replace(/^\s+/, "");
  return [before, after].filter(Boolean).join("\n\n") + "\n";
}

export async function removeSectionAndCommit(
  docPath: string,
  anchor: string,
  persona: Persona,
  message: string,
): Promise<string> {
  await ensureSotRepo();
  const current = readDoc(docPath);
  if (!current) return "";
  const updated = removeSection(current, anchor);
  writeFileSync(resolve(SOT_REPO, docPath), updated);
  return commitAs(persona, message);
}

export async function log(): Promise<{ sha: string; author: string; date: string; message: string }[]> {
  if (!existsSync(resolve(SOT_REPO, ".git"))) return [];
  // A freshly `git init`'d repo has no commits yet — `git log` errors. Treat as empty.
  const head = await git().raw(["rev-parse", "--verify", "HEAD"]).catch(() => null);
  if (!head) return [];
  const l = await git().log(["--no-merges"]);
  return l.all.map((c) => ({
    sha: c.hash.slice(0, 7),
    author: c.author_name,
    date: c.date,
    message: c.message,
  }));
}

export async function diffForSha(sha: string): Promise<string> {
  return git().show([sha, "--no-color"]);
}
