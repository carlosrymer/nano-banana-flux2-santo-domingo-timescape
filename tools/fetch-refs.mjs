// Pull real reference images from Wikimedia Commons (CC/PD) to ground the generation.
// For each query, grab the top file's scaled URL + attribution, save to references/.
// Human grounding step — these images calibrate prompts and seed the anchor.

import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REFDIR = join(__dirname, "..", "references");
mkdirSync(REFDIR, { recursive: true });
const UA = "SantoDomingoTimescape/1.0 (research; contact carlos.rymer@gmail.com)";

// slug -> search string (Commons file-namespace search). Ordered by grounding priority.
const QUERIES = {
  "aerial-ozama-mouth": "Santo Domingo Ozama river aerial",
  "fortaleza-ozama-aerial": "Fortaleza Ozama aerial",
  "fortaleza-ozama": "Fortaleza Ozama Torre del Homenaje",
  "ciudad-colonial-aerial": "Ciudad Colonial Santo Domingo aerial",
  "catedral-primada": "Catedral Primada Santo Domingo",
  "alcazar-colon": "Alcázar de Colón Santo Domingo",
  "santo-domingo-skyline": "Santo Domingo skyline city",
  "malecon-santo-domingo": "Malecón Santo Domingo Avenida Washington",
  "puente-duarte": "Puente Duarte Ozama Santo Domingo",
  "faro-a-colon": "Faro a Colón Columbus Lighthouse Santo Domingo",
  "teleferico": "Teleférico Santo Domingo cable car",
  "ozama-river-barrios": "Ozama river Santo Domingo barrio",
  "humedales-mangrove": "Los Haitises mangrove Dominican Republic",
  "dry-forest": "dry forest Dominican Republic",
  "villa-duarte-east": "Villa Duarte Santo Domingo",
  "colonial-street": "Calle Las Damas Santo Domingo",
};

async function commonsTop(query, n = 3) {
  const api = "https://commons.wikimedia.org/w/api.php";
  const p = new URLSearchParams({
    action: "query", format: "json", generator: "search",
    gsrsearch: `filetype:bitmap ${query}`, gsrnamespace: "6", gsrlimit: String(n),
    prop: "imageinfo", iiprop: "url|extmetadata|mime|size", iiurlwidth: "1600",
  });
  const res = await fetch(`${api}?${p}`, { headers: { "User-Agent": UA } });
  const j = await res.json();
  const pages = Object.values(j?.query?.pages || {});
  // sort by search index to keep relevance
  pages.sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  return pages.map((pg) => {
    const ii = pg.imageinfo?.[0];
    if (!ii) return null;
    const md = ii.extmetadata || {};
    return {
      title: pg.title, url: ii.thumburl || ii.url, mime: ii.mime,
      w: ii.thumbwidth || ii.width, h: ii.thumbheight || ii.height,
      artist: (md.Artist?.value || "").replace(/<[^>]+>/g, "").slice(0, 120),
      license: md.LicenseShortName?.value || "",
      descUrl: ii.descriptionurl,
    };
  }).filter(Boolean);
}

const manifest = [];
for (const [slug, query] of Object.entries(QUERIES)) {
  try {
    const hits = await commonsTop(query, 3);
    let saved = 0;
    for (let i = 0; i < hits.length && saved < 2; i++) {
      const h = hits[i];
      if (!/jpeg|png|jpg/i.test(h.mime || "")) continue;
      const ext = /png/i.test(h.mime) ? "png" : "jpg";
      const name = `${slug}-${saved + 1}.${ext}`;
      try {
        const img = await fetch(h.url, { headers: { "User-Agent": UA } });
        if (!img.ok) continue;
        const buf = Buffer.from(await img.arrayBuffer());
        writeFileSync(join(REFDIR, name), buf);
        manifest.push({ file: name, query, ...h, bytes: buf.length });
        console.log(`saved ${name}  (${h.w}x${h.h}) ${h.license}  ${h.title}`);
        saved++;
      } catch (e) { console.warn(`dl fail ${name}: ${e.message}`); }
    }
    if (!saved) console.warn(`no image for "${query}"`);
  } catch (e) { console.warn(`query fail ${slug}: ${e.message}`); }
}
writeFileSync(join(REFDIR, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`\n${manifest.length} reference images saved to references/`);
