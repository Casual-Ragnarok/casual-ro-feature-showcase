import stories from './stories.json' with { type: 'json' };
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const base = 'https://feature.casualro.top/';
const get = id => stories.find(s => s.id === id);
const poke = s => s.id === '0011';
const preview = s => s.id === '0005';
const link = s => poke(s) ? 'pokeworld/' : `dlc/${s.id}/`;
const cover = (s, small = false) => poke(s) ? 'pokeworld-cover.jpg' : `${small ? 'thumb' : 'cover'}-${s.id}.webp`;
const featured = ['0009', '0012', '0011', '0007', '0215'].map(get);

function page(body, s) {
  const prefix = s ? '../../' : '';
  const title = (s ? s.title + ' · ' : '') + '特色介绍 · 随缘仙境';
  const description = s ? s.blurb : '查看随缘仙境的团队战场、北桥钓鱼、口袋妖怪世界、隐藏任务等玩法，查询入口、奖励和操作方法。';
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#fff9f7">
<link rel="canonical" href="${base}${s ? link(s) : ''}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${base}assets/${cover(s || featured[0])}">
<link rel="icon" href="${prefix}assets/favicon.svg?v=sakura" type="image/svg+xml">
<link rel="stylesheet" href="https://repos.casualro.top/shared/site.css">
<script defer data-site="features" src="https://repos.casualro.top/shared/site.js"></script>
<link rel="stylesheet" href="${prefix}assets/directory.css">
<script defer src="${prefix}assets/directory.js"></script>
</head>
<body class="feature-home">
<header class="site-header"></header>
<main id="main" class="folio"${s ? ` style="--tone:#${s.tone}"` : ''}>
${body.replace(/^[ \t]+\n/gm, '')}
</main>
<footer id="footer"></footer>
</body>
</html>
`;
}

function art(s, prefix, small, priority = false) {
  const mobile = small || poke(s) ? '' :
    ` srcset="${prefix}assets/${cover(s,true)} 640w, ${prefix}assets/${cover(s)} 1672w" sizes="(max-width:940px) 92vw, 696px"`;
  return `<img src="${prefix}assets/${cover(s,small)}"${mobile} alt="${s.alt}" width="640" height="360" ${priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}
function meta(s, showTitle = false) {
  return `<p class="caption">DLC-${s.id} <span>${showTitle ? s.title : s.category}</span>${preview(s) ? ' <b>暂未开放</b>' : ''}</p>`;
}
function icon(dex) {
  return `<svg class="action-icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">${dex ? '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M3 12h6m6 0h6"/>' : '<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>'}</svg>`;
}
function actions(s, prefix) {
  return `<div class="feature-card-actions"><a href="${prefix}${link(s)}" aria-label="${s.title} · ${preview(s) ? '章节预告' : '玩法介绍'}">${icon(false)}${preview(s) ? '章节预告' : '玩法介绍'}</a>${poke(s) ? `<a href="${prefix}pokeworld/pokedex/">${icon(true)}口袋妖怪图鉴</a>` : ''}</div>`;
}
function card(s, prefix='') {
  return `<article class="story-card" id="dlc-${s.id}" data-category="${s.category}" data-keywords="${s.keywords} ${s.headline}" style="--tone:#${s.tone}">
  <div class="picture">${art(s,prefix,true)}</div>
  <div class="card-copy">${meta(s)}<h3>${s.title}</h3><p>${s.blurb}</p>${actions(s,prefix)}</div>
</article>`;
}

function home() {
  const categories = ['全部', ...new Set(stories.map(s => s.category))];
  return page(`<div class="shelf-heading"><h1>特色介绍</h1><a href="#dlc">浏览 ${stories.length} 项 DLC ↓</a></div>
<section class="spotlight" data-switch aria-label="封面故事">
${featured.map((s,i) => `<article class="feature-cover" id="cover-${s.id}" data-panel style="--tone:#${s.tone}"${i ? ' hidden' : ''}>
  <div class="picture" style="background:center/cover url(assets/${cover(s,true)})">${art(s,'',false,!i)}</div>
  <div class="cover-copy">${meta(s,true)}<h2>${s.headline}</h2><p>${s.blurb}</p>${actions(s,'')}${poke(s) ? '<small>708 种伙伴 · 1,941 种外观</small>' : ''}</div>
</article>`).join('\n')}
<div class="bookmarks" data-controls hidden>
${featured.map(s => `<button aria-controls="cover-${s.id}" style="--tone:#${s.tone}">${art(s,'',true)}<span>${s.title}</span></button>`).join('\n')}
</div>
</section>
<section id="dlc" aria-label="特色目录">
<div class="shelf-heading"><h2>全部玩法</h2><small>开放范围以各服公告为准</small></div>
<div class="guide-tools" hidden>
  <div>${categories.map(c => `<button>${c}</button>`).join('')}</div>
  <input type="search" placeholder="搜索玩法、关键词或编号" aria-label="搜索玩法、关键词或编号">
</div>
<p class="guide-result" role="status" hidden></p>
<div class="story-grid">
${stories.map(s=>card(s)).join('\n')}
</div>
</section>`);
}

function option(s, [label,title,copy,extra], i) {
  const scene = s.id === '0002';
  const linkTo = s.id === '0000' ? get(extra) : null;
  return `<div data-panel id="choice-${i}" class="scene${scene ? ' dialogue ' + extra : ''}">
  <small>${label}</small><h3>${title}</h3><p>${copy.replaceAll('／ ','<br>')}</p>
  ${linkTo ? `<a href="../../${link(linkTo)}">去看「${linkTo.title}」</a>` : ''}
</div>`;
}
function story(s) {
  const back = `<a href="../../#dlc-${s.id}">← 返回特色目录</a>`;
  return page(`<div class="trail">${back} ${meta(s)}</div>
<article>
  <div class="chapter">
    <div class="picture">${art(s,'../../',false,true)}</div>
    <div class="cover-copy"><h1>${s.title}</h1><h2>${s.headline}</h2><p>${s.lead}</p></div>
  </div>
  <div class="reading">
    <section data-switch class="encounter">
      <h2>${s.question}</h2>
      <div class="choices" data-controls hidden>
        ${s.options.map(([label],i) => `<button aria-controls="choice-${i}">${label}</button>`).join('')}
      </div>
      <div aria-live="polite">${s.options.map((o,i)=>option(s,o,i)).join('\n')}</div>
      ${preview(s) ? '<a class="wiki-link" href="https://wiki.casualro.top/episodes.html#EP19">查看 EP 章节时间线 ↗</a>' : ''}
      ${s.wiki ? `<a class="wiki-link" href="https://wiki.casualro.top/guides/${s.wiki}.html">${s.wikiLabel} ↗</a>` : ''}
    </section>
    <section class="route">
      <h2>${s.guide}</h2>
      <ol>${s.steps.map(([heading,text]) => `<li><h3>${heading}</h3><p>${text}</p></li>`).join('\n')}</ol>
    </section>
  </div>
  <p class="imprint">封面为主题插画。开放时间和实际规则以各服公告为准。</p>
</article>
<section>
  <div class="shelf-heading"><h2>相关玩法</h2>${back}</div>
  <div class="story-grid related">${s.related.map(id=>card(get(id),'../../')).join('\n')}</div>
</section>`,s);
}

// Keep direct links and full text available on static hosts without JavaScript.
const pages = new Map([['index.html',home()]]);
for (const s of stories.filter(s => !poke(s))) pages.set(link(s)+'index.html',story(s));
for (const [name,html] of pages) {
  const target = resolve(root,name);
  if (process.argv.includes('--check')) {
    if ((await readFile(target,'utf8')).replaceAll('\r\n','\n') !== html)
      throw new Error('Run npm run generate to refresh ' + name);
  } else {
    await mkdir(dirname(target),{recursive:true});
    await writeFile(target,html);
  }
}
