import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url"; import { dirname, join } from "node:path";
const REFDIR = join(dirname(fileURLToPath(import.meta.url)), "..", "references");
const UA = "SantoDomingoTimescape/1.0 (research; carlos.rymer@gmail.com)";
const Q = {
  "faro-aerial":"Faro a Colon aerial",
  "faro-cross":"Columbus Lighthouse Santo Domingo aerial",
  "calle-las-damas":"Calle Las Damas Santo Domingo",
  "casas-reales":"Museo de las Casas Reales Santo Domingo",
  "colonial-rooftops":"Ciudad Colonial Santo Domingo street",
  "malecon-skyline":"Malecon Santo Domingo skyline towers",
  "torre-homenaje":"Torre del Homenaje Santo Domingo",
  "colonial-arch":"colonial architecture Santo Domingo Zona Colonial",
};
async function top(query,n=6){
  const p=new URLSearchParams({action:"query",format:"json",generator:"search",
    gsrsearch:query,gsrnamespace:"6",gsrlimit:String(n),prop:"imageinfo",
    iiprop:"url|mime|size|extmetadata",iiurlwidth:"1600"});
  const r=await fetch(`https://commons.wikimedia.org/w/api.php?${p}`,{headers:{"User-Agent":UA}});
  const j=await r.json(); const pages=Object.values(j?.query?.pages||{});
  pages.sort((a,b)=>(a.index??0)-(b.index??0));
  return pages.map(pg=>{const ii=pg.imageinfo?.[0];if(!ii)return null;const md=ii.extmetadata||{};
    return {title:pg.title,url:ii.thumburl||ii.url,mime:ii.mime,w:ii.thumbwidth,h:ii.thumbheight,license:md.LicenseShortName?.value||""};}).filter(Boolean);
}
const man=JSON.parse(readFileSync(join(REFDIR,"manifest.json"),"utf8"));
for(const [slug,query] of Object.entries(Q)){
  const hits=await top(query,6); let saved=0;
  for(let i=0;i<hits.length&&saved<1;i++){const h=hits[i];
    if(!/jpeg|jpg|png/i.test(h.mime||"")||(h.w<800))continue;
    const ext=/png/i.test(h.mime)?"png":"jpg"; const name=`arch-${slug}.${ext}`;
    try{const im=await fetch(h.url,{headers:{"User-Agent":UA}});if(!im.ok)continue;
      const buf=Buffer.from(await im.arrayBuffer());writeFileSync(join(REFDIR,name),buf);
      man.push({file:name,query,...h,bytes:buf.length});
      console.log(`saved ${name} (${h.w}x${h.h}) ${h.license} ${h.title}`);saved++;
    }catch(e){}
  }
  if(!saved)console.warn(`none for "${query}"`);
}
writeFileSync(join(REFDIR,"manifest.json"),JSON.stringify(man,null,2));
