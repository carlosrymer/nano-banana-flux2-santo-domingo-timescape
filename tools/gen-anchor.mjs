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

// The fixed frame. TWO geographic corrections baked in:
//  (1) the Ozama is a SINGLE unbroken channel (no fork);
//  (2) ORIENTATION: looking SOUTH out to the Caribbean, so the WEST bank (Colonial Zone,
//      Fortaleza, Distrito Nacional high-rises) is on the RIGHT, and the EAST bank (Villa
//      Duarte + the flat, cross-shaped Faro a Colón) is on the LEFT.
const ANCHOR_PROMPT = `A photorealistic high aerial oblique photograph of the mouth of the Ozama River in
Santo Domingo, Dominican Republic, present day, shot from a drone ~300 m up, looking SOUTH down the river
toward the open Caribbean Sea, in clear late-afternoon golden light.

CAMERA & GEOGRAPHY — follow EXACTLY (this is the real layout):
- The viewer looks SOUTH, downstream. The single, wide Ozama river channel runs from the lower foreground
  straight AWAY to the open Caribbean Sea on the horizon in the distance (center/upper frame). It is ONE
  unbroken channel — it does NOT fork, split, or wrap around anything.
- RIGHT side of the frame = the WEST bank. In the near-right foreground sits the historic Ciudad Colonial:
  a dense low quarter of coral-limestone colonial buildings with terracotta-tile roofs, and at the river's
  southern tip, right at the water's edge, the stone Fortaleza Ozama — a square crenellated medieval keep
  (Torre del Homenaje) flying a Dominican flag on solid ground (NOT an island). Beyond the colonial zone,
  farther right and receding along the coast toward the sea, rises the modern Distrito Nacional skyline of
  glass-and-concrete high-rise towers with a seafront Malecón boulevard.
- LEFT side of the frame = the EAST bank. Lower-rise dense city and barrios (Villa Duarte). Set BACK from
  the water, mid-distance on the left, stands the Faro a Colón: an enormous LOW, FLAT, GREY concrete
  monument LYING ON THE GROUND, shaped like a giant cross seen from above (a supine cross, only a few
  stories tall, stepped/terraced sides) — it is NOT a tower and NOT an upright cross; it lies flat in a
  large park. Cargo port cranes and docks also line parts of the east bank.

Realistic tropical light, deep blue-green water, scattered boats and a few ships. Ultra-detailed, natural
color, documentary aerial photography, sharp focus, no text, no watermark, no labels.`;

const refs = [
  join(REF, "aerial-ozama-mouth-1.jpg"),  // real river-mouth layout + city extent
  join(REF, "arch-calle-las-damas.jpg"),  // Ciudad Colonial coral-stone architecture
  join(REF, "santo-domingo-skyline-1.jpg"),// Distrito Nacional high-rises
  join(REF, "faro-massing.jpg"),          // Faro a Colón — low grey stepped-concrete massing
  join(REF, "ozama-barrios-1.jpg"),        // Fortaleza / Torre del Homenaje detail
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
