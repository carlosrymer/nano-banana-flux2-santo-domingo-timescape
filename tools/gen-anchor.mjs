// Generate the canonical present-day (2026) ANCHOR frame that defines the fixed vantage
// every era shares. Grounded on real reference photos fed as image inputs to Nano Banana Pro.
// Produces a few candidates to choose from.

import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { nanoBanana } from "./imagegen.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const REF = join(ROOT, "references");
const OUT = join(ROOT, "anchor");
mkdirSync(OUT, { recursive: true });

// The fixed frame, described precisely so every era can be edited from it.
const ANCHOR_PROMPT = `A photorealistic high aerial oblique photograph of the mouth of the Ozama River in
Santo Domingo, Dominican Republic, present day, shot from a drone about 250 meters above the water on a
clear late-afternoon golden hour. COMPOSITION (keep this exact framing): the wide Ozama river channel runs
from the lower foreground out to the open Caribbean Sea on the left horizon; on the near WEST bank, center
of frame, a low limestone bluff carries the stone Fortaleza Ozama — a square crenellated medieval keep
(Torre del Homenaje) with a Dominican flag — right at the river's edge; behind and to the right of the
fortress spreads the historic Ciudad Colonial (low buildings with terracotta roofs), and beyond it the
modern Distrito Nacional skyline of mid-rise and glass towers recedes into haze; the far EAST bank on the
right side of the river is dense lower-rise city with port cranes. Realistic tropical light, deep blue
water, scattered boats, true-to-life geography. Ultra-detailed, natural color, documentary aerial
photography, sharp focus, no text, no watermark, no labels.`;

const refs = [
  join(REF, "aerial-ozama-mouth-1.jpg"), // composition + river + city extent
  join(REF, "ozama-barrios-1.jpg"),       // fortress landmark detail
  join(REF, "santo-domingo-skyline-1.jpg"), // modern skyline
];

const n = parseInt(process.argv[2] || "2", 10);
for (let i = 1; i <= n; i++) {
  try {
    const { buf, mime } = await nanoBanana({ prompt: ANCHOR_PROMPT, refs, aspectRatio: "16:9", resolution: "2K" });
    const ext = /png/.test(mime) ? "png" : "jpg";
    const p = join(OUT, `anchor-cand-${i}.${ext}`);
    writeFileSync(p, buf);
    console.log(`anchor candidate ${i}: ${buf.length} bytes -> ${p}`);
  } catch (e) {
    console.error(`candidate ${i} failed:`, e.message);
  }
}
console.log("done");
