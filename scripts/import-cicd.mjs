import {readFile, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(path.join(root, 'reference/cicd-capture.json'), 'utf8'));
if(source.html.length !== source.htmlLength) throw new Error('Incomplete source');
let content = source.html.replace('class="r-0"', 'class="r-0 shared-snapshot cicd-note"');
await mkdir(path.join(root,'images/cicd'),{recursive:true});
for(const [i,url] of source.images.entries()) {
 if(!url.startsWith('https:')) continue;
 const file=`images/cicd/image-${i}.png`;
 try { await readFile(path.join(root,file)); }
 catch { const response=await fetch(url); if(!response.ok) throw new Error(`Image ${i}: ${response.status}`); await writeFile(path.join(root,file),Buffer.from(await response.arrayBuffer())); }
 content=content.replaceAll(url.replaceAll('&','&amp;'),'/'+file).replaceAll(url,'/'+file);
}
let headings = 0;
content = content.replace(/<(h[123])\b([^>]*)>/g, (_,tag,attrs)=>`<${tag}${attrs} id="${++headings === 1 ? '_top' : `cicd-heading-${headings}`}">`);
content = content.replaceAll('/cdn/assets/sprites-core-37e39bb5.svg', '/images/ems-sprites.svg');
content = content.replace(/<pre\b/, '<pre id="cicd-code-1"').replace(/<button\b/, '<button data-session-copy="cicd-code-1"');
content = content.replace('<use href="#lightweight-conversation-copy-compact"></use>', '<path d="M8 4h12v14H8zM4 8v14h12" fill="none" stroke="currentColor" stroke-width="1.5"></path>');
const rules=source.styles.map((s,i)=>{
  s=s.replace(/grid-template-columns:((?:[\d.]+px\s*)+)(;|$)/g,(_,tracks,end)=>`grid-template-columns:repeat(${tracks.trim().split(/\s+/).length},minmax(0,1fr))${end}`);
  return `.cicd-note .r-${i},.cicd-note.r-${i}{${s.split(';').filter(Boolean).map(x=>x+'!important').join(';')}}`;
});
await writeFile(path.join(root,'assets/cicd.css'),rules.join('\n')+`
.shared-snapshot.cicd-note{width:100%;min-width:0;background:#fff!important;color:#0d0d0d!important;padding:clamp(12px,2vw,24px);box-sizing:border-box}
.cicd-note *{min-width:0;box-sizing:border-box}
.cicd-note [data-d-table-viewport]{overflow-x:auto;max-width:100%;padding-inline:0!important}
.cicd-note table{width:100%;border-collapse:collapse!important}
.cicd-note th,.cicd-note td{border:1px solid #d9dfe3!important;padding:10px 12px!important}
.cicd-note pre{overflow-x:auto;max-width:100%}
.cicd-note.cicd-note img,.cicd-note.cicd-note svg{max-width:100%!important;height:auto!important}
.cicd-note h1,.cicd-note h2,.cicd-note h3{scroll-margin-top:6rem}
main:has(.cicd-note)>.content-panel:first-child{display:none}
`);
let shell=await readFile(path.join(root,'bdd-framework/session-3-advanced-playwright-bdd/index.html'),'utf8');
const start=shell.indexOf('<section aria-label="DIL content"');
const tags=/<\/?section\b[^>]*>/g; tags.lastIndex=start;
let depth=0,end;
for(let m;(m=tags.exec(shell));){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=tags.lastIndex;break;}}
if(start<0||!end) throw new Error('Missing shell');
shell=shell.slice(0,start)+content+shell.slice(end);
const title='CI/CD – Complete beginner’s guide';
const description='CI/CD fundamentals, Continuous Integration, Continuous Delivery, Continuous Deployment, environments, Jenkins, and automation pipelines.';
shell=shell.replace(/<title>[\s\S]*?<\/title>/,`<title>${title} | Automation Testing</title>`)
 .replace(/<meta name="description"[^>]*>/,`<meta name="description" content="${description}">`)
 .replace(/<meta property="og:title"[^>]*>/,`<meta property="og:title" content="${title}">`)
 .replace(/<meta property="og:description"[^>]*>/,`<meta property="og:description" content="${description}">`)
 .replace('/assets/session-3.css','/assets/cicd.css')
 .replace(/\s*<link rel="stylesheet" href="\/assets\/session-1.css">/,'')
 .replace('/assets/session-3.js','/assets/session.js');
const dir=path.join(root,'ci-cd/complete-beginners-guide');
await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'index.html'),shell.trimEnd()+'\n');
console.log({headings,images:source.images.length,codes:source.codes.length,uses:source.uses});
