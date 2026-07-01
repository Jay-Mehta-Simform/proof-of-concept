import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { DATA_DIR, STORE_FILE, FIXTURES } from "./paths";
import type { DB, Persona } from "./types";

function seedPersonas(): Persona[] {
  const raw = readFileSync(`${FIXTURES}/personas.json`, "utf8");
  return JSON.parse(raw) as Persona[];
}

function empty(): DB {
  return {
    personas: seedPersonas(),
    items: [],
    questions: [],
    timeline: [],
    actionItems: [],
    jobs: [],
    onboarded: false,
  };
}

/**
 * Dead-simple JSON store. Deliberately not Postgres — the DB is not where the
 * implementation challenges of this feature live; git + headless Claude are.
 * Reads fresh from disk each call so the Next dev server's multiple module
 * instances stay consistent.
 */
export function load(): DB {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(STORE_FILE)) {
    const db = empty();
    writeFileSync(STORE_FILE, JSON.stringify(db, null, 2));
    return db;
  }
  return JSON.parse(readFileSync(STORE_FILE, "utf8")) as DB;
}

export function save(db: DB): void {
  writeFileSync(STORE_FILE, JSON.stringify(db, null, 2));
}

/** Read-modify-write helper. */
export function mutate<T>(fn: (db: DB) => T): T {
  const db = load();
  const out = fn(db);
  save(db);
  return out;
}

export const id = (prefix: string) => `${prefix}_${randomUUID().slice(0, 8)}`;
export const now = () => new Date().toISOString();

export function personaByEmail(db: DB, email?: string): Persona | undefined {
  if (!email) return undefined;
  return db.personas.find((p) => p.email.toLowerCase() === email.toLowerCase());
}

export function personaByRole(db: DB, role: string): Persona | undefined {
  return db.personas.find((p) => p.rolePreset === role);
}
