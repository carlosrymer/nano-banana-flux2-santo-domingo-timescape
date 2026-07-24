# PRD — Santo Domingo · Photoreal Timescape

## Problem statement

Six centuries of landscape change at the mouth of the Ozama River — the birthplace of colonial Santo Domingo,
now a Caribbean megacity with a plastic-choked river — are invisible on any single modern photograph. And this
showcase needs a fair, demanding test of two frontier image models on the one thing that's genuinely hard for
image generators: **photorealism *and* consistency of a real place across time, from a single fixed vantage.**

## Target user

The curious public, students, and anyone interested in Santo Domingo / Caribbean history — plus readers
evaluating how Nano Banana Pro and FLUX 2 handle photoreal, temporally-consistent image generation.

## Goals

- Reconstruct one fixed aerial vantage of the Ozama river mouth across 12 eras, **photoreal, no cartoons**.
- Hold the vantage **consistent** era to era (same camera, same geography), grounded in the real landscape.
- Run the two models **head-to-head** on identical prompts and a shared anchor, and report honestly which does
  photorealism + consistency better.
- Ship a fast, accessible, fully static dark-gallery viewer (GitHub Pages, no backend).

## Non-goals

- Not claiming pre-1900 frames are real photographs — they are photoreal reconstructions (flagged by the badge).
- No backend, accounts, analytics; no 3D/GIS; no live per-view API calls (frames are pre-generated).
- Not a pixel-perfect scientific reconstruction — it's an honest, well-grounded visualization.

## Scope (MVP)

A single dark-themed page: a fixed-vantage photoreal image that transforms across **12 eras (1450–2024)**; a
**snapping time-scrubber** (+ prev/next, arrow keys, deep links); a **model view toggle** (Nano Banana Pro /
FLUX 2 / Compare); a **model-vs-model compare-wipe** with a draggable divider; per-era **info panels**,
**confidence badge**, **sources drawer**; and a **change-strip** of three sparklines (green cover, built area,
population). Responsive, keyboard-navigable, `prefers-reduced-motion`-honoring.

## User stories

- As a visitor, I want to drag through time and watch one real view transform photorealistically.
- As a skeptic, I want to wipe between two AI models on the same era and judge which looks more real/consistent.
- As a student, I want each era summarized with sources and a confidence rating so I can trust what I see.
- As someone evaluating the models, I want an honest per-era generation log and a clear verdict.

## Success criteria

**Product:** golden path works on the live URL — scrub all 12 eras (image + panels + badge + sources update),
switch models, run the compare-wipe; responsive on mobile; reduced-motion honored; **no console errors, no
missing images**. (Automated verifier: 7/7 checks, 0 console errors, 0 missing images.)

**The model trial — did they deliver photoreal + consistent?**

- ✅ **Photorealism:** both Nano Banana Pro and FLUX 2 produced genuinely photoreal, convincing aerials of the
  real place across all 12 eras — a clear step beyond stylized illustration.
- ✅ **Consistency — Nano Banana Pro wins.** It held the fixed camera/geometry tightest across eras, including
  the hardest edit (erase the whole city → 1450 forest, keeping the promontory/river), and rendered specific
  modern motifs correctly (teleférico, trash-barrier). Native 2K.
- ⚠️ **FLUX 2** matched or beat it on raw photoreal *texture/grit* but **drifted the frame** more (looser
  cross-era co-registration) and output lower resolution / didn't always honor 16:9.
- ✅ **Method proven:** editing one real-grounded anchor *backward* in time (identical prompts to both models)
  is what made consistency achievable — better than from-scratch per era.

Net: **both are frontier-class for photorealism; Nano Banana Pro is the stronger choice for a *consistent*
fixed-vantage timeline.** Evidence: [`tools/CONSISTENCY_LOG.md`](tools/CONSISTENCY_LOG.md).

## Risks / open questions

- **Historical honesty for deep time** — pre-1900 is reconstruction; mitigated by the confidence badge + sources.
- **Cross-model co-registration** isn't pixel-locked (FLUX drift); the compare is an honest A/B, not an overlay.
- **Reproducibility** depends on model versions, seeds (FLUX), and prompt phrasing — documented.
- **A third model (MAI-Image-2.5-Pro)** would strengthen the comparison but was quota-gated at build time.

## Timeline

Single build session: verify both image APIs → gather + vet real references → generate a real-grounded anchor →
edit backward through 12 eras with both models → optimize + wire the dark-gallery viewer → deploy → verify →
write up → hub index.
