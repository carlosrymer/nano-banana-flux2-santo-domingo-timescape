# Architecture — Santo Domingo · Photoreal Timescape

## Overview

A **fully static single-page site**: `index.html` + `styles.css` + `app.js`, one generated data bundle
(`data/eras.js`), and 24 photoreal JPEGs (12 eras × 2 models) under `images/<model>/`. No backend, no build
step to run it, no runtime dependencies. The *images* are the work of two frontier models; a human wrote the
scaffolding, curated the history and reference imagery, and built the viewer.

The idea: one **fixed aerial vantage** at the mouth of the Ozama River, reconstructed across **12 eras
(1450→2024)** by **Nano Banana Pro** and **FLUX 2**, shown head-to-head.

## System diagram

```mermaid
flowchart TD
    subgraph Ground["Grounding (offline)"]
        REF[Real reference photos<br/>Wikimedia · fetch-refs.mjs] --> ANCHOR
        HIST[Curated timeline<br/>data/eras.json] --> PROMPTS[per-era edit prompts]
    end
    subgraph Gen["Generation (offline)"]
        ANCHOR[Canonical 2026 anchor frame<br/>Nano Banana Pro, grounded on refs] --> EDIT
        PROMPTS --> EDIT
        EDIT{edit the SAME anchor<br/>backward, era by era}
        EDIT -->|gemini-3-pro-image| NB[images/nanobanana/*.jpg]
        EDIT -->|flux-2-pro| FX[images/flux/*.jpg]
        NB --> OPT[optimize-images.mjs<br/>1600px, ~330KB] 
        FX --> OPT
        HIST --> BUILD[build-data.mjs] --> EJS[data/eras.js<br/>window.ERAS/META]
    end
    subgraph Runtime["Runtime (browser)"]
        EJS --> APP[app.js]
        OPT --> APP
        APP --> UI[scrubber · model toggle · compare-wipe<br/>panels · confidence badge · sources · sparklines]
    end
    Gen -.commit.-> Pages[GitHub Pages] -.serves.-> Runtime
```

## Components

| Component | Responsibility | Tech |
|---|---|---|
| `data/eras.json` | Curated 12-era timeline (summary, sourced panels, metrics, citations, confidence) | Hand-authored JSON |
| `anchor/anchor.jpg` | The canonical present-day fixed-vantage frame every era is edited from | **Nano Banana Pro** |
| `images/nanobanana/<id>.jpg` | Per-era photoreal frame | **Nano Banana Pro (`gemini-3-pro-image`)** |
| `images/flux/<id>.jpg` | Per-era photoreal frame | **FLUX 2 [pro] (Black Forest Labs)** |
| `references/` | Real CC/PD reference photos + manifest (grounding, not shipped as content) | Wikimedia |
| `index.html` / `styles.css` | Dark gallery shell + theme | Vanilla (human) |
| `app.js` | Viewer: image cross-fade, model toggle, compare-wipe, scrubber, panels, badge, sources, sparklines, deep links | Vanilla JS (human) |
| `tools/imagegen.mjs` | API clients for both models | Node (human) |
| `tools/gen-anchor.mjs`, `gen-eras.mjs`, `era-prompts.mjs` | Anchor + per-era generation | Node (human) |
| `tools/optimize-images.mjs`, `build-data.mjs`, `verify.mjs` | Web-optimize, bundle, golden-path QA | Node (human) |

## Data flow — the anchor + backward-edit method

1. **Ground.** Pull real reference photographs (Wikimedia) of the Fortaleza Ozama, Colonial Zone, modern
   skyline, port, mangroves and dry forest. Curate the 12-era historical timeline in `eras.json`.
2. **Anchor.** Generate **one** photoreal present-day aerial of the fixed vantage with Nano Banana Pro,
   feeding the real references as image inputs so the geography is right. This frame defines the camera.
3. **Edit backward.** For each era, feed **both** models the *same* anchor + an *identical* per-era prompt
   ("same camera and geometry, but as it looked in <year>…"). Editing one real frame back in time is far more
   consistent than generating each era from scratch. Output → `images/<model>/<id>.jpg`.
4. **Optimize + bundle.** Downscale/compress the 24 images (canvas, no native deps); bundle `eras.json` →
   `window.ERAS`/`window.META`.
5. **Runtime.** `app.js` sets `<img>` sources per current model + era, cross-fades on change, and in Compare
   mode clips a second `<img>` (the other model) under a draggable divider. Scrubber snaps to the nearest era;
   panels, confidence badge, sources, sparkline highlight and URL hash update together.

## Deployment

GitHub Pages, serving the repo root of `main` directly (static site at root). Enable once under **Settings →
Pages → Deploy from a branch → `main` / `/root`**; thereafter a redeploy is a push. An equivalent Actions
workflow is provided at `tools/deploy.yml.staged` (needs a token with the `workflow` scope, which this build
session did not have). No AWS, zero runtime cost.

## Tech choices & rationale

- **Static images, not live API calls.** Generation is expensive and slow; the site ships the 24 finished
  frames as plain files — instant, free, and the models' output is frozen for honest comparison.
- **Identical prompts + one shared anchor** so the head-to-head is fair: the only variable is each model's
  editing behavior.
- **How each model was used:** Nano Banana Pro via the Gemini `generateContent` API with
  `responseModalities:["IMAGE"]` + `imageConfig` (aspect ratio, 2K); FLUX 2 [pro] via the Black Forest Labs
  submit→poll REST flow (`x-key` auth, `input_image` for the edit, 10-minute delivery URLs downloaded
  immediately). Both took the anchor as the reference image.

## Known limitations / tradeoffs

- **No pre-1900 photographs exist** — early eras are photoreal *reconstructions*; the confidence badge is
  explicit about it.
- **Cross-model co-registration is imperfect** — FLUX drifts the frame more than Nano Banana, so the Compare
  wipe is an honest A/B of two interpretations, not a pixel-locked overlay.
- **FLUX resolution/aspect** capped below Nano Banana's 2K and didn't always honor the requested 16:9.
- **Sparkline metrics** are normalized illustrative estimates (direction + rough magnitude), not survey data.
