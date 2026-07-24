// Generate per-era photoreal images by editing the fixed anchor with each model.
//   node tools/gen-eras.mjs <nanobanana|flux> <eraId|all>
// Both models edit anchor/anchor.jpg with the per-era prompt. Anchor is passed as the
// reference/edit image so the fixed vantage is held. Output -> images/<model>/<eraId>.jpg

import { writeFileSync, mkdirSync, existsSync, appendFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { nanoBanana, flux } from "./imagegen.mjs";
import { loadEras } from "./eralib.mjs";
import { eraPrompt } from "./era-prompts.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const ANCHOR = join(ROOT, "anchor", "anchor.jpg");
const LOG = join(ROOT, "tools", "CONSISTENCY_LOG.md");

const modelArg = process.argv[2];
const eraArg = process.argv[3] || "all";
if (!["nanobanana", "flux"].includes(modelArg)) {
  console.error("usage: node tools/gen-eras.mjs <nanobanana|flux> <eraId|all>");
  process.exit(1);
}

const eras = loadEras().eras;
const targets = eraArg === "all" ? eras : eras.filter((e) => e.id === eraArg);
if (!targets.length) { console.error("no such era:", eraArg); process.exit(1); }

const outDir = join(ROOT, "images", modelArg);
mkdirSync(outDir, { recursive: true });

async function genOne(era) {
  const prompt = eraPrompt(era.id);
  const t0 = Date.now();
  const gen = modelArg === "nanobanana"
    ? await nanoBanana({ prompt, refs: [ANCHOR], aspectRatio: "16:9", resolution: "2K" })
    : await flux({ prompt, refs: [ANCHOR], aspectRatio: "16:9", seed: 7 });
  const out = join(outDir, `${era.id}.jpg`);
  writeFileSync(out, gen.buf);
  const secs = ((Date.now() - t0) / 1000).toFixed(0);
  console.log(`[${modelArg}] ${era.index} ${era.id} -> ${(gen.buf.length/1024|0)}KB in ${secs}s`);
  appendFileSync(LOG, `- ${modelArg} · era ${era.index} ${era.id} (${era.anchorYear}) · ${(gen.buf.length/1024|0)}KB · ${secs}s\n`);
  return out;
}

for (const era of targets) {
  try { await genOne(era); }
  catch (e) { console.error(`[${modelArg}] ${era.id} FAILED: ${e.message}`); }
}
console.log("done");
