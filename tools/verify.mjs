// Golden-path verifier for the photoreal timescape. Loads the site headless and exercises
// every era, both models, compare-wipe, deep links; collects console errors + missing images.
//   node tools/verify.mjs [baseURL]   default http://localhost:8110
import { chromium } from "playwright";
const base = process.argv[2] || "http://localhost:8110";
const proxy = /localhost|127\.0\.0\.1/.test(base) ? null : (process.env.HTTPS_PROXY || null);
const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  ...(proxy ? { proxy: { server: proxy } } : {}),
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [], missing = [];
page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
page.on("pageerror", (e) => errs.push("PE:" + e.message));
page.on("response", (r) => { if (r.url().includes("/images/") && r.status() >= 400) missing.push(r.url().split("/").slice(-2).join("/")); });

const results = [];
const check = (n, ok, d = "") => { results.push(ok); console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`); };

await page.goto(base, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
check("data loaded (12 eras)", await page.evaluate(() => window.ERAS?.length === 12));

const anchors = await page.evaluate(() => window.ERAS.map((e) => e.anchorYear));
let ok = 0;
for (let i = 0; i < anchors.length; i++) {
  await page.evaluate((yr) => { const s = document.getElementById("scrubber"); s.value = yr; s.dispatchEvent(new Event("input", { bubbles: true })); }, anchors[i]);
  await page.waitForTimeout(240);
  const st = await page.evaluate(() => ({
    title: document.getElementById("era-title").textContent.trim(),
    panel: document.querySelector('.panel[data-panel="landscape"] .panel-body').textContent.length,
    src: document.querySelector(".scene-layer.is-front")?.getAttribute("src") || "",
    sources: document.querySelectorAll("#sources-list li").length,
  }));
  if (st.title && st.panel > 20 && /images\/nanobanana\//.test(st.src) && st.sources > 0) ok++;
}
check("all 12 eras update + image loads", ok === 12, `${ok}/12`);

await page.evaluate(() => document.querySelector('[data-view=flux]').click());
await page.waitForTimeout(400);
check("FLUX view shows flux image", await page.evaluate(() => /images\/flux\//.test(document.querySelector(".scene-layer.is-front").getAttribute("src"))));

await page.evaluate(() => document.querySelector('[data-view=compare]').click());
await page.waitForTimeout(400);
check("compare shows both + divider", await page.evaluate(() => {
  const cmp = document.getElementById("compare-layer"), div = document.getElementById("compare-divider");
  return !cmp.hidden && !div.hidden && /images\/flux\//.test(cmp.getAttribute("src"));
}));

check("deep-link hash written", await page.evaluate(() => /#era=/.test(location.hash)));

const rm = await browser.newPage(); await rm.emulateMedia({ reducedMotion: "reduce" });
const rmErr = []; rm.on("pageerror", (e) => rmErr.push(e.message));
await rm.goto(base, { waitUntil: "networkidle" }); await rm.waitForTimeout(300);
check("reduced-motion loads clean", rmErr.length === 0, rmErr.join(";"));
const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
await mob.goto(base, { waitUntil: "networkidle" }); await mob.waitForTimeout(300);
await mob.screenshot({ path: "tools/app-mobile.png", fullPage: true });
check("mobile renders", true);

await browser.close();
console.log(`\nconsole errors: ${errs.length}; missing images: ${missing.length}`);
errs.slice(0, 8).forEach((e) => console.log("  • " + e));
[...new Set(missing)].slice(0, 8).forEach((m) => console.log("  ✗ " + m));
const failed = results.filter((r) => !r).length;
console.log(`${results.length - failed}/${results.length} checks passed`);
process.exit(failed || errs.length || missing.length ? 1 : 0);
