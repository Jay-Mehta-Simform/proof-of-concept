import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

export const ROOT = resolve(here, "..");
export const DATA_DIR = resolve(ROOT, ".data");
export const STORE_FILE = resolve(DATA_DIR, "store.json");
export const SOT_REPO = resolve(DATA_DIR, "sot-repo");
export const SAMPLE_REPO = resolve(ROOT, "fixtures/sample-repo");
export const FIXTURES = resolve(ROOT, "fixtures");
