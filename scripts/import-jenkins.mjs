import {readFile, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(path.join(root, 'reference/jenkins-capture.json'), 'utf8'));
if(source.html.length !== source.htmlLength) throw new Error('Incomplete source');
let content = source.html.replace('class="r-0"', 'class="r-0 shared-snapshot jenkins-note"');
await mkdir(path.join(root,'images/jenkins'),{recursive:true});
for(const [i,url] of source.images.entries()) {
 if(!url.startsWith('https:')) continue;
 const file=`images/jenkins/image-${i}.png`;
 try { await readFile(path.join(root,file)); }
 catch { const response=await fetch(url); if(!response.ok) throw new Error(`Image ${i}: ${response.status}`); await writeFile(path.join(root,file),Buffer.from(await response.arrayBuffer())); }
 content=content.replaceAll(url.replaceAll('&','&amp;'),'/'+file).replaceAll(url,'/'+file);
}
content=content.replace(/<button\b[^>]*aria-label="(?:Add to Favorites|Checking Favorites status|Open [^"]*)"[^>]*>[\s\S]*?<\/button>/g,'');
content=content.replaceAll('/cdn/assets/startup-v2/optimized/assets/icons-ebcaf729b3d604b7.svg','/images/jenkins/icons.svg');
let headings = 0;
content = content.replace(/<(h[123])\b([^>]*)>/g, (_,tag,attrs)=>`<${tag}${attrs} id="${++headings === 1 ? '_top' : `jenkins-heading-${headings}`}">`);
content = content.replaceAll('/cdn/assets/sprites-core-37e39bb5.svg', '/images/ems-sprites.svg');
let code=0; content=content.replaceAll('id="code-block-viewer"',()=>`id="jenkins-code-${++code}"`);
content = content.replace('<use href="#lightweight-conversation-copy-compact"></use>', '<path d="M8 4h12v14H8zM4 8v14h12" fill="none" stroke="currentColor" stroke-width="1.5"></path>');
const removedHeadings=[...content.matchAll(/<h[123]\b[^>]*>[\s\S]*?<\/h[123]>/g)];
const sectionStart=n=>removedHeadings.find(m=>m[0].replace(/<[^>]+>/g,'').startsWith(n+'. '))?.index;
const removeStart=sectionStart(12),removeEnd=sectionStart(17);
if(removeStart===undefined||removeEnd<=removeStart)throw Error('Missing sections 12–16');
content=content.slice(0,removeStart)+content.slice(removeEnd);
content=content.replace(/(<h[123]\b[^>]*>\s*(?:<strong\b[^>]*>)?)(1[7-9]|2[01])(\.\s)/g,(_,prefix,n,dot)=>prefix+(Number(n)-5)+dot);
const rules=source.styles.map((s,i)=>{
  s=s.replace(/grid-template-columns:((?:[\d.]+px\s*)+)(;|$)/g,(_,tracks,end)=>`grid-template-columns:repeat(${tracks.trim().split(/\s+/).length},minmax(0,1fr))${end}`);
  s=s.replace(/margin:([^;]*)/g,(_,v)=>'margin:'+v.replace(/-[\d.]+px/g,'0px'));
  return `.jenkins-note .r-${i},.jenkins-note.r-${i}{${s.split(';').filter(Boolean).map(x=>x+'!important').join(';')}}`;
});
await writeFile(path.join(root,'assets/jenkins.css'),rules.join('\n')+`
.shared-snapshot.jenkins-note{width:100%;min-width:0;background:#fff!important;color:#0d0d0d!important;padding:clamp(12px,2vw,24px);box-sizing:border-box}
.jenkins-note *{min-width:0;box-sizing:border-box}
.jenkins-note [data-d-table-viewport]{overflow-x:auto;max-width:100%;padding-inline:0!important}
.jenkins-note table{width:100%;border-collapse:collapse!important}
.jenkins-note th,.jenkins-note td{border:1px solid #d9dfe3!important;padding:10px 12px!important}
.jenkins-note pre{overflow-x:auto;max-width:100%}
.jenkins-note.jenkins-note img,.jenkins-note.jenkins-note svg{max-width:100%!important;height:auto!important}
.jenkins-note h1,.jenkins-note h2,.jenkins-note h3{scroll-margin-top:6rem}
main:has(.jenkins-note)>.content-panel:first-child{display:none}
`);
let shell=await readFile(path.join(root,'bdd-framework/session-3-advanced-playwright-bdd/index.html'),'utf8');
const start=shell.indexOf('<section aria-label="DIL content"');
const tags=/<\/?section\b[^>]*>/g; tags.lastIndex=start;
let depth=0,end;
for(let m;(m=tags.exec(shell));){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=tags.lastIndex;break;}}
if(start<0||!end) throw new Error('Missing shell');
shell=shell.slice(0,start).replace('id="_top"','id="page-title"')+content+shell.slice(end);
const title='Jenkins – Complete notes from beginner to practical';
const description='Complete Jenkins notes covering installation, jobs, plugins, scheduling, Playwright automation, reports and pipelines.';
shell=shell.replace(/<title>[\s\S]*?<\/title>/,`<title>${title} | Automation Testing</title>`)
 .replace(/<meta name="description"[^>]*>/,`<meta name="description" content="${description}">`)
 .replace(/<meta property="og:title"[^>]*>/,`<meta property="og:title" content="${title}">`)
 .replace(/<meta property="og:description"[^>]*>/,`<meta property="og:description" content="${description}">`)
 .replace('/assets/session-3.css','/assets/jenkins.css')
 .replace(/\s*<link rel="stylesheet" href="\/assets\/session-1.css">/,'')
 .replace('/assets/session-3.js','/assets/session.js').replace('</head>','<link rel="stylesheet" href="/assets/jenkins-layout.css"><script defer src="/assets/jenkins.js"></script></head>');
const dir=path.join(root,'ci-cd/jenkins-complete-notes');
await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'index.html'),shell.trimEnd()+'\n');
console.log({headings,images:source.images.length,codes:source.codes.length});

