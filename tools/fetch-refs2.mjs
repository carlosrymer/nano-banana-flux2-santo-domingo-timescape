import { writeFileSync, mkdirSync, appendFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url"; import { dirname, join } from "node:path";
const __dirname = dirname(fileURLToPath(import.meta.url));
const REFDIR = join(__dirname, "..", "references");
const UA = "SantoDomingoTimescape/1.0 (research; carlos.rymer@gmail.com)";
const Q = {
  "malecon": "Malecon Santo Domingo", "puente-duarte": "Duarte Bridge Santo Domingo",
  "faro-a-colon": "Columbus Lighthouse Santo Domingo", "teleferico": "cable car Santo Domingo",
  "ozama-barrios": "Ozama river Santo Domingo", "mangrove-dr": "mangrove Dominican Republic",
  "dry-forest-dr": "Hispaniola dry forest", "villa-duarte": "Villa Duarte",
  "sans-souci-port": "Sans Souci Santo Domingo port", "interceptor": "Ozama river pollution",
};
async function top(query,n=4){
  const p=new URLSearchParams({action:"query",format:"json",generator:"search",
    gsrsearch:query,gsrnamespace:"6",gsrlimit:String(n),prop:"imageinfo",
    iiprop:"url|mime|size|extmetadata",iiurlwidth:"1600"});
  const r=await fetch(`https://commons.wikimedia.org/w/api.php?${p}`,{headers:{"User-Agent":UA}});
  const j=await r.json(); const pages=Object.values(j?.query?.pages||{});
  pages.sort((a,b)=>(a.index??0)-(b.index??0));
  return pages.map(pg=>{const ii=pg.imageinfo?.[0]; if(!ii)return null; const md=ii.extmetadata||{};
    return {title:pg.title,url:ii.thumburl||ii.url,mime:ii.mime,w:ii.thumbwidth,h:ii.thumbheight,
      license:md.LicenseShortName?.value||""};}).filter(Boolean);
}
const man=JSON.parse(readFileSync(join(REFDIR,"manifest.json"),"utf8"));
for(const [slug,query] of Object.entries(Q)){
  const hits=await top(query,4); let saved=0;
  for(let i=0;i<hits.length&&saved<1;i++){const h=hits[i];
    if(!/jpeg|jpg|png/i.test(h.mime||""))continue;
    const ext=/png/i.test(h.mime)?"png":"jpg"; const name=`${slug}-1.${ext}`;
    try{const im=await fetch(h.url,{headers:{"User-Agent":UA}}); if(!im.ok)continue;
      const buf=Buffer.from(await im.arrayBuffer()); writeFileSync(join(REFDIR,name),buf);
      man.push({file:name,query,...h,bytes:buf.length});
      console.log(`saved ${name} (${h.w}x${h.h}) ${h.license} ${h.title}`); saved++;
    }catch(e){}
  }
  if(!saved)console.warn(`none for "${query}"`);
}
writeFileSync(join(REFDIR,"manifest.json"),JSON.stringify(man,null,2));
