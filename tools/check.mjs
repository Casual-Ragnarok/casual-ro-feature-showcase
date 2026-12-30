import { numbers, chapterPages } from './chapters.mjs';
import stories from './stories.json' with { type: 'json' };
import assert from 'node:assert/strict';
import {readFile,access,readdir} from 'node:fs/promises';
import {resolve,dirname,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const prohibited=/AegisName|SourceArchive|petskillattack|CaptureRate|pokemon_(?:mob|pet|item)_db|[DR]:[\\/]|\.(?:grf|spr|act|yml|ya?ml|csv|sql|zip)(?:["'\s?]|$)/i;
for(const name of [...chapterPages,'index.html','pokeworld/index.html','pokeworld/pokedex/index.html']){
 const text=await readFile(resolve(root,name),'utf8');assert(!prohibited.test(text),`Non-public content in ${name}`);
 assert(text.includes('https://repos.casualro.top/shared/site.css')&&text.includes('data-site="features"'),'Central theme missing');
 assert(text.includes('https://repos.casualro.top/shared/site.js'),'Central navigation/footer missing');
 for(const [,url] of text.matchAll(/(?:src|href)="([^"#]+)"/g))if(!/^(https?:|mailto:)/.test(url))await access(resolve(dirname(resolve(root,name)),url.split(/[?#]/)[0].replace(/\/$/,"/index.html")));
}
const script=await readFile(resolve(root,'assets/world.js'),'utf8');assert(!prohibited.test(script));assert(!/fetch\(|localStorage|innerHTML|https?:/.test(script),'No external data or script injection');
for(const entry of (await readdir(resolve(root,'assets'))).filter(name=>name!=='dex'))assert(['.webp','.jpg','.svg','.css','.js'].includes(extname(entry)),'Unexpected public asset');
assert((await readFile(resolve(root,'index.html'),'utf8')).includes('href="pokeworld/"'));
console.log('PASS: links/assets, public content, no private game files or resource catalog.');

const data=await readFile(resolve(root,'assets/dex-data.js'),'utf8');assert(!prohibited.test(data),'Private data in public catalog');const rows=JSON.parse(data.slice(data.indexOf('const POKEDEX = ')+'const POKEDEX = '.length).trim().replace(/;$/,''));assert.equal(rows.length,1941);assert.equal(new Set(rows.map(r=>r[0])).size,708);assert(rows.every(r=>r.length===5&&Number.isInteger(r[0])));const dexScript=await readFile(resolve(root,'assets/dex.js'),'utf8');assert(!prohibited.test(dexScript));assert(!/fetch\(|innerHTML|localStorage/.test(dexScript));console.log('PASS: 708 species / 1941 public display entries with public name and form fields only.');

for(let i=0;i<20;i++)await access(resolve(root,`assets/dex/atlas-${String(i).padStart(2,'0')}.webp`));console.log('PASS: approved watermarked display atlases.');

assert(!/data-dex-query|dex-examples/.test(await readFile(resolve(root,'pokeworld/index.html'),'utf8')),'No preset search keywords');assert.equal(rows.filter(r=>r[0]===25&&r[3].includes('羁绊')).length,2);assert.equal(rows.filter(r=>r[0]===25&&r[3].includes('圣诞')).length,2);

const intro=await readFile(resolve(root,'pokeworld/index.html'),'utf8');const catalog=await readFile(resolve(root,'pokeworld/pokedex/index.html'),'utf8');assert(!intro.includes('id="dex-search"')&&!intro.includes('assets/dex-data.js'),'Intro must not load the Pokedex');assert(intro.includes('class="hero-actions"')&&intro.includes('href="pokedex/"'));assert(catalog.includes('id="dex-search"')&&catalog.includes('data-image-base="../../assets/dex/"')&&catalog.includes('href="../"'));console.log('PASS: dedicated Pokedex page, return link and horizontal hero actions.');

for(const page of ['index.html','pokeworld/index.html','pokeworld/pokedex/index.html']){const html=await readFile(resolve(root,page),'utf8');assert(html.includes('data-site="features"')&&html.includes('shared/site.js')&&html.includes('assets/favicon.svg?v=sakura'),'Shared footer entry and favicon missing');}

const listing=await readFile(resolve(root,'index.html'),'utf8');
assert(listing.includes('<article class="feature-cover"'));
for(const html of [listing.match(/id="cover-0011"[\s\S]*?<\/article>/)[0],intro]){
  const actions=html.match(/<div class="(?:feature-card-actions|hero-actions)">([\s\S]*?)<\/div>/)[1];
  assert.equal((actions.match(/class="action-icon"/g)||[]).length,2);
  assert(!/[↗↓→]/.test(actions));
}

const entries=[...listing.matchAll(/<article class="story-card" id="dlc-(\d{4})" data-category="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
assert.deepEqual(entries.map(entry=>entry[1]),numbers,'DLC directory order or numbering changed');
assert(listing.includes('aria-controls="cover-0215"') && numbers.includes('0215'));
assert(listing.includes('浏览 '+entries.length+' 项 DLC'));
for(const [,number,category,body] of entries) {
  assert(body.includes('DLC-'+number) && body.includes('<h3>') && body.includes('class="feature-card-actions"'));
  assert(listing.includes('>'+category+'</button>'),'Missing category button');
  if(number==='0005') assert(body.includes('暂未开放'));
  if(number==='0011') {
    assert(body.includes('href="pokeworld/"') && body.includes('href="pokeworld/pokedex/"'));
    continue;
  }
  assert(body.includes('href="dlc/'+number+'/"') && body.includes('src="assets/thumb-'+number+'.webp"'));
  const html=await readFile(resolve(root,'dlc',number,'index.html'),'utf8');
  assert(html.includes('href="../../#dlc-'+number+'"'));
  assert(html.includes('src="../../assets/cover-'+number+'.webp"'));
  assert(html.includes('assets/favicon.svg?v=sakura') && html.includes('assets/directory.js'));
  if(number==='0215') {
    assert(html.includes('https://wiki.casualro.top/guides/fishing.html'));
    for(const zone of ['溪流 · 26 种','观赏 · 21 种','海湾 · 33 种']) assert(html.includes(zone));
  }
  const steps = (html.match(/<li>/g)||[]).length;
  const story=stories.find(s=>s.id===number);
  assert(story.steps.length>=2 && story.options.length>=2);
  assert.equal(steps,story.steps.length);
  if(number==='0009') assert.equal(story.options.length,13);
  if(number==='0005') assert(html.includes('episodes.html#EP19'));
  assert.equal((html.match(/<h1>/g)||[]).length,1);
  assert.equal(html.includes('暂未开放'),number==='0005');
  assert.equal((html.match(/aria-controls="choice-/g)||[]).length,story.options.length);
}
const directory=await readFile(resolve(root,'assets/directory.js'),'utf8');
assert(!/fetch\(|innerHTML|localStorage|https?:/.test(directory));
const pages=await Promise.all(chapterPages.map(name=>readFile(resolve(root,name),'utf8')));
for (const text of [listing,...pages,directory,await readFile(resolve(root,'assets/directory.css'),'utf8')]) {
  assert(!prohibited.test(text) && !/\?{3,}|\uFFFD|_cro[\\/]|#(?:include|define|ifdef)|CasualRO_DLC_|BOT_INTERNAL_TOKEN|\.\w*cpp\b|\.hpp\b|sourceMappingURL|casual-ro-server/i.test(text),'Unexpected internal content in feature directory');
  const ids=[...text.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for(const [,id] of text.matchAll(/aria-controls="([^"]+)"/g)) assert(ids.includes(id),'Missing panel '+id);
}
console.log(`PASS: ${entries.length} ordered features, ${chapterPages.length} illustrated chapters, all 13 battlefields, preview status and PokeWorld links.`);
