import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { removeRequestedPassages } from './genai-content.mjs';
const root = path.resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(path.join(root, 'reference/genai-capture.json'), 'utf8'));
if(source.html.includes('[Truncated]')) throw new Error('Incomplete capture');
let index=0, heading=0;
const rules=[];
let content=source.html.replace(/<!--[^]*?-->/g,'').replace(/<([a-z][\w:-]*)\b([^>]*?)(\/?)>/gi,(tag,name,attrs,close)=>{
  const n=index++; const style=source.styles[n];
  if(!style) throw new Error(`Missing style ${n}`);
  const svg=['svg','path','circle','rect','line','polyline','polygon','text','g','use','defs','marker','tspan'].includes(name);
  const filtered=style.filter(([p])=> !['width','height','max-width','grid-template-columns'].includes(p) || svg || name==='img');
  const inline=attrs.match(/\sstyle="([^"]*)"/)?.[1]||'';
  for(const prop of ['width','height']){const value=inline.match(new RegExp(`--x-${prop}:\\s*([^;]+)`))?.[1];if(value&&/^\d+(?:\.\d+)?px$/.test(value)&&parseFloat(value)<=100){const old=filtered.findIndex(([p])=>p===prop);if(old>=0)filtered.splice(old,1);filtered.push([prop,value]);}}
  const grid=style.find(([p])=>p==='grid-template-columns')?.[1];
  if(grid && grid!=='none') filtered.push(['grid-template-columns',`repeat(${grid.trim().split(/\s+/).length},minmax(0,1fr))`]);
  rules.push(`.genai-note .ai-${n},.genai-note.ai-${n}{${filtered.map(([p,v])=>`${p}:${v}`).join(';')}}`);
  attrs=attrs.replace(/\sclass="[^"]*"/g,'').replace(/\sstyle="[^"]*"/g,'');
  if(/^h[1-3]$/.test(name)){attrs=attrs.replace(/\sid="[^"]*"/g,'');attrs+=` id="${heading++===0?'_top':`ai-heading-${heading}`}"`;}
  if(n===0) attrs+=' aria-label="DIL content"';
  return `<${name}${attrs} class="ai-${n}${n===0?' shared-snapshot genai-note':''}"${close}>`;
});
if(index!==source.styles.length) throw new Error(`Node mismatch ${index}/${source.styles.length}`);
content = removeRequestedPassages(content);
let shell=await readFile(path.join(root,'bdd-framework/session-3-advanced-playwright-bdd/index.html'),'utf8');
const start=shell.indexOf('<section aria-label="DIL content"');
const tags=/<\/?section\b[^>]*>/g;tags.lastIndex=start;let depth=0,end;
for(let m;(m=tags.exec(shell));){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=tags.lastIndex;break;}}
shell=shell.slice(0,start)+content+shell.slice(end);
const title='AI Foundations for QA — Generative AI (GenAI)';
shell=shell.replace(/<title>[^]*?<\/title>/,`<title>${title} | Automation Testing</title>`)
 .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,'$1Complete AI Foundations for QA lesson: all 15 topics, diagrams, practical activities and knowledge check.')
 .replace(/(<meta property="og:title" content=")[^"]*/g,`$1${title}`)
 .replace('/assets/session-3.css','/assets/genai.css')
 .replace('/assets/session-3.js','/assets/genai.js')
 .replace(/\s*<link rel="stylesheet" href="\/assets\/session-1.css">/,'');
shell=shell.replace(/<h1 id="_top"[^>]*>[^]*?<\/h1>/,`<h1>${title}</h1>`);
await mkdir(path.join(root,'ai/generative-ai-foundations'),{recursive:true});
await writeFile(path.join(root,'ai/generative-ai-foundations/index.html'),shell.trimEnd()+'\n');
await writeFile(path.join(root,'assets/genai.css'),rules.join('\n')+`
.genai-note{width:100%;min-width:0;background:#fff;color:#0d0d0d;padding:clamp(12px,2vw,24px)}
.genai-note *{min-width:0;box-sizing:border-box}
.genai-note div{max-width:100%!important}
.genai-note img,.genai-note svg{max-width:100%!important;object-fit:contain}
.genai-note svg:not([data-d-component=icon]){height:auto!important}
.genai-note img{height:auto!important}
.genai-note pre,.genai-note [data-d-table-viewport]{overflow-x:auto;max-width:100%}
.genai-note table{width:100%;border-collapse:collapse}
.genai-note th,.genai-note td{padding:10px;border:1px solid #ddd}
.genai-note h1,.genai-note h2,.genai-note h3{scroll-margin-top:6rem}
.genai-note button{cursor:pointer}
.genai-note [role=radio]{width:16px;height:16px;flex:0 0 16px;border:1px solid #777;border-radius:50%}
.genai-note [role=radio][aria-checked=true]{background:#168375;box-shadow:inset 0 0 0 3px white}
.genai-note input[type=range]{width:100%}
.genai-note [data-d-component=divider]{height:1px;min-height:1px;padding:0;margin-block:16px}
.genai-note [data-ai-token][hidden]{display:none!important}
.genai-note [hidden]{display:none!important}
.genai-note [data-d-component=slider]>div:has([data-slider-mark]){position:relative;display:flex;justify-content:space-between;height:auto}
.genai-note [data-slider-mark]{position:static;width:auto}
.genai-note [data-d-component=slider] [inert]{display:none}
main:has(.genai-note)>.content-panel:first-child{display:none}
@media(max-width:600px){.genai-note [data-d-component=row]{flex-wrap:wrap}.genai-note [data-d-component=grid]{grid-template-columns:minmax(0,1fr)!important}}
`);
console.log({nodes:index,headings:heading,codes:source.codes.length});
