# Santo Domingo · Photoreal Timescape

**Try it live: [https://carlosrymer.github.io/nano-banana-flux2-santo-domingo-timescape/](https://carlosrymer.github.io/nano-banana-flux2-santo-domingo-timescape/)**

A **photorealistic, temporally-consistent image timeline** of Santo Domingo at the mouth of the Ozama
River — one fixed aerial vantage, morphing across **12 eras from the Taíno estuary (1450) to the modern
megacity (2024)** — with every era reconstructed **head-to-head by two frontier image models**. Drag the
time-scrubber; switch between models; or drag **Compare** to wipe between them on the same era.

## What this showcases

**Technology:** two frontier text-and-image models, trialed on the same hard task — *photorealism +
cross-era consistency from a single fixed vantage*:

- **Nano Banana Pro** — Google, `gemini-3-pro-image` (the top of LMArena's image + editing boards)
- **FLUX 2 [pro]** — Black Forest Labs (a 2026 photorealism leader, built around multi-reference editing)

**The method (identical for both, so the comparison is fair):** we generated **one** photoreal present-day
aerial *anchor* of the Ozama river mouth (grounded in real reference photographs of the Fortaleza Ozama,
the Colonial Zone and the modern skyline), then edited that same frame **backward in time** — era by era —
feeding each model the anchor plus an identical per-era prompt. The still-standing **Fortaleza Ozama**
(unchanged since ~1505) and the river/promontory landform are the consistency anchors.

### The honest verdict

Both models produce **genuinely photoreal, beautiful** aerials — a real step-change from the stylized SVG
of the [Kimi K3 build](https://github.com/carlosrymer/kimi-k3-santo-domingo-timescape). On the specific
thing this trial tested — *holding one vantage consistent across 12 eras* — they diverged:

- **Nano Banana Pro held the fixed frame tightest.** Camera angle, altitude, framing and the
  river/promontory geometry stayed put era to era, even through the hardest edit (erase the entire modern
  city → 1450 forest-and-mangrove estuary, keeping the bare limestone promontory where the fortress sits).
  It also nailed specific modern motifs — the red teleférico cabins on their cable, the floating
  trash-barrier at the mouth. Native 2K. **Best temporal consistency.**
- **FLUX 2 rendered gorgeous, arguably grittier texture** — dense barrios, port detail, materials — but
  **drifted the camera** more: it re-frames and zooms differently per era, so the two models don't perfectly
  co-register in the Compare wipe. Its output also capped lower-resolution than Nano Banana's 2K.
- **Net:** for a *consistent* photoreal timeline, **Nano Banana Pro wins on consistency**; FLUX competes on
  raw photoreal richness but is the looser of the two on frame-lock. Both are frontier-class; the compare
  wipe lets you judge for yourself.

What surprised us: image-to-image "edit the same frame backward" **works remarkably well** for this — far
better than generating each era from scratch — and a single real-grounded anchor is enough to carry the
geography across 600 years. Full per-model notes, prompts and the operational gotchas (Nano Banana via
`generateContent` with `imageConfig`; FLUX's submit→poll flow and 10-minute delivery URLs; FLUX not always
honoring the requested aspect ratio) are in [`tools/CONSISTENCY_LOG.md`](tools/CONSISTENCY_LOG.md) and
[`ARCHITECTURE.md`](ARCHITECTURE.md).

**A note on honesty:** there are **no photographs before ~1900**. The Taíno and colonial eras are photoreal
*reconstructions* grounded in real landmarks, engravings and ecosystem references — the per-era **confidence
badge** marks how documented each frame is. A third frontier model, **Microsoft MAI-Image-2.5-Pro**, supports
the same editing method and is a natural addition for a future iteration; it was in limited-preview (quota-gated)
at build time.

## The use case

Six centuries of change at the birthplace of colonial Santo Domingo — estuary → grid city → walled fortress →
megacity with a plastic-choked river — are invisible on any single modern photo. A fixed-vantage photoreal
time machine makes that transformation legible, and doubles as a fair, demanding test of two models' core
claim: real-looking images, grounded in a real place, held consistent over time.

## Docs

- [Architecture](ARCHITECTURE.md) — system design, the anchor+backward-edit method, deployment
- [PRD](PRD.md) — problem, scope, success criteria (incl. the model-vs-model result)
- [Consistency log](tools/CONSISTENCY_LOG.md) — per-era generation record for both models

## Running locally

```bash
python3 -m http.server 8110        # then open http://localhost:8110

# Regenerating the images (needs GEMINI_API_KEY + BFL_API_KEY) is optional:
npm install                        # dev tooling only (Playwright, QA)
node tools/fetch-refs.mjs          # pull real reference photos (Wikimedia)
node tools/gen-anchor.mjs          # make canonical 2026 anchor (Nano Banana Pro)
node tools/gen-eras.mjs nanobanana all
node tools/gen-eras.mjs flux all
node tools/optimize-images.mjs     # web-optimize
node tools/build-data.mjs          # bundle eras.json -> data/eras.js
node tools/verify.mjs              # golden-path check
```

## Stack

Vanilla HTML + CSS + JavaScript (no framework, no runtime dependencies), dark gallery theme, photoreal
`<img>` scenes served as static files. Data in a single curated `data/eras.json`. Generation tooling is
Node (ESM) calling the Google Gemini and Black Forest Labs image APIs; QA uses Playwright.

## Deployed via

GitHub Pages, serving the repo root of `main`. Enable once under **Settings → Pages → Deploy from a branch →
`main` / `/root`**. No AWS, no backend.

---
Part of the [AI Frontier Showcase](https://github.com/carlosrymer/ai-frontier-showcase-builds) —
a running log of real-world builds trialing frontier AI models and frameworks as they ship.
