// Web-optimize the generated images (downscale to 1600px wide, JPEG q~0.82) using the
// headless browser's canvas — no native deps. Overwrites images/<model>/<id>.jpg in place.
import { chromium } from "playwright";
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome" });
const page = await browser.newPage();

const MAXW = 1600, Q = 0.82;
let before = 0, after = 0, n = 0;
for (const model of ["nanobanana", "flux"]) {
  const dir = join(ROOT, "images", model);
  for (const f of readdirSync(dir).filter((x) => /\.jpg$/i.test(x))) {
    const p = join(dir, f);
    // Skip already-optimized files (avoids re-compressing on partial regenerations).
    if (statSync(p).size < 800_000) continue;
    const b64 = readFileSync(p).toString("base64");
    before += statSync(p).size;
    const out = await page.evaluate(async ({ b64, MAXW, Q }) => {
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = "data:image/jpeg;base64," + b64; });
      const scale = Math.min(1, MAXW / img.naturalWidth);
      const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      return c.toDataURL("image/jpeg", Q).split(",")[1];
    }, { b64, MAXW, Q });
    const buf = Buffer.from(out, "base64");
    writeFileSync(p, buf);
    after += buf.length; n++;
  }
}
await browser.close();
console.log(`optimized ${n} images: ${(before/1e6).toFixed(1)}MB -> ${(after/1e6).toFixed(1)}MB`);
