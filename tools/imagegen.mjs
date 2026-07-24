// Image-generation engine for the two frontier models under trial.
// Human-authored API wiring; the IMAGES are the models' work.
//
//  nanoBanana({prompt, refs, aspectRatio}) -> {buf, mime}   (Google gemini-3-pro-image)
//  flux({prompt, refs, aspectRatio, seed})  -> {buf, mime}   (Black Forest Labs flux-2-pro)
//
// Both accept `refs` = array of image file paths (used as reference/edit inputs).

import { readFileSync } from "node:fs";
import { basename } from "node:path";

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const BFL_KEY = process.env.BFL_API_KEY;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function b64(path) {
  return readFileSync(path).toString("base64");
}
function mimeOf(path) {
  return /\.png$/i.test(path) ? "image/png" : "image/jpeg";
}

async function withRetry(fn, label, tries = 4) {
  const backoff = [3000, 6000, 12000, 24000];
  let last;
  for (let i = 0; i <= tries; i++) {
    try { return await fn(); }
    catch (e) {
      last = e;
      if (e.fatal || i === tries) break;
      console.warn(`[${label}] attempt ${i + 1} failed: ${String(e.message).slice(0, 140)}; retry in ${backoff[i] / 1000}s`);
      await sleep(backoff[i]);
    }
  }
  throw last;
}

// ---- Nano Banana Pro (Google Gemini 3 Pro Image) --------------------------------
export async function nanoBanana({ prompt, refs = [], aspectRatio = "16:9", model = "gemini-3-pro-image", resolution = "2K" }) {
  if (!GEMINI_KEY) throw new Error("GEMINI_API_KEY not set");
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_KEY}`;
  const parts = [{ text: prompt }];
  for (const r of refs) parts.push({ inlineData: { mimeType: mimeOf(r), data: b64(r) } });
  const body = {
    contents: [{ parts }],
    generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio, imageSize: resolution } },
  };
  return withRetry(async () => {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await res.json();
    if (j.error) {
      const err = new Error(`gemini ${j.error.code}: ${j.error.message}`);
      if (j.error.code === 400 || j.error.code === 403) err.fatal = true;
      throw err;
    }
    const cand = j.candidates?.[0];
    const img = cand?.content?.parts?.find((p) => p.inlineData)?.inlineData;
    if (!img) throw new Error(`no image (finish=${cand?.finishReason}) ${JSON.stringify(cand?.content?.parts?.map(p=>Object.keys(p))||[])}`);
    return { buf: Buffer.from(img.data, "base64"), mime: img.mimeType };
  }, `nanobanana ${basename(refs[0]||"txt")}`);
}

// ---- FLUX 2 [pro] (Black Forest Labs) -------------------------------------------
export async function flux({ prompt, refs = [], aspectRatio = "16:9", seed = 42, model = "flux-2-pro" }) {
  if (!BFL_KEY) throw new Error("BFL_API_KEY not set");
  const payload = { prompt, aspect_ratio: aspectRatio, seed };
  // FLUX.2 references/editing: input_image, input_image_2 ... (base64 or URL). Use base64.
  refs.forEach((r, i) => {
    const key = i === 0 ? "input_image" : `input_image_${i + 1}`;
    payload[key] = b64(r);
  });
  return withRetry(async () => {
    const sub = await fetch(`https://api.bfl.ai/v1/${model}`, {
      method: "POST",
      headers: { accept: "application/json", "x-key": BFL_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const s = await sub.json();
    if (!s.polling_url) {
      const err = new Error(`bfl submit: ${JSON.stringify(s).slice(0, 200)}`);
      if (sub.status === 400 || sub.status === 402 || sub.status === 403) err.fatal = true;
      throw err;
    }
    for (let i = 0; i < 90; i++) {
      const r = await (await fetch(s.polling_url, { headers: { "x-key": BFL_KEY } })).json();
      if (r.status === "Ready") {
        const imgUrl = r.result?.sample;
        const dl = await fetch(imgUrl);
        if (!dl.ok) throw new Error(`bfl download HTTP ${dl.status}`);
        return { buf: Buffer.from(await dl.arrayBuffer()), mime: "image/png" };
      }
      if (r.status === "Error" || r.status === "Failed") throw new Error(`bfl ${r.status}: ${JSON.stringify(r).slice(0,160)}`);
      await sleep(2500);
    }
    throw new Error("bfl timed out polling");
  }, `flux`);
}

export const MODELS = { nanoBanana, flux };
