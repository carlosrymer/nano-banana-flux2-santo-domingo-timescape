import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const __dirname = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(__dirname, "..");
export function loadEras() {
  return JSON.parse(readFileSync(join(ROOT, "data", "eras.json"), "utf8"));
}
