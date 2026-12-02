import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(path.join(root, 'reference/ems-capture.json'), 'utf8'));
if (source.html.length !== source.htmlLength || source.html.includes('[Truncated]')) throw new Error('Incomplete capture');
let content = source.html.replace(/<div class="r-229" data-d-component="col"[\s\S]*$/, '</div>');
content = content.replaceAll('/cdn/assets/sprites-core-37e39bb5.svg', '/images/ems-sprites.svg');
content = content.replace('class="r-0"', 'class="r-0 shared-snapshot ems-note"');
let heading = 0;
content = content.replace(/<(h[123])\b([^>]*)>/g, (_, tag, attrs) => `<${tag}${attrs} id="${++heading === 1 ? '_top' : `ems-heading-${heading}`}">`);
const rules = source.styles.map((s, i) => {
  s = s.replace(/grid-template-columns:((?:[\d.]+px\s*)+)(;|$)/g, (_, tracks, end) => `grid-template-columns:repeat(${tracks.trim().split(/\s+/).length},minmax(0,1fr))${end}`);
  return `.ems-note .r-${i},.ems-note.r-${i}{${s.split(';').filter(Boolean).map(d => d + '!important').join(';')}}`;
});
await writeFile(path.join(root, 'assets/ems.css'), rules.join('\n') + `
.shared-snapshot.ems-note{width:100%;min-width:0;background:#fff!important;color:#0d0d0d!important;padding:clamp(12px,2vw,24px);box-sizing:border-box}
.ems-note *{min-width:0;box-sizing:border-box}
.ems-note [data-d-table-viewport]{overflow-x:auto;max-width:100%;padding-inline:0!important}
.ems-note input,.ems-note select,.ems-note textarea{width:100%;max-width:100%}
.ems-note table{width:100%;border-collapse:collapse}
.ems-note pre{overflow-x:auto;max-width:100%}
.ems-note img,.ems-note svg{max-width:100%;height:auto}
.ems-note div:has(>img){flex:1 1 0%;min-width:0}
.ems-note img{width:100%}
.ems-note .r-80>div:has(>img){flex:0 1 180px;max-width:45%}
.ems-note h1,.ems-note h2,.ems-note h3{scroll-margin-top:6rem}
main:has(.ems-note)>.content-panel:first-child{display:none}
/* Restore details that cannot be represented by a computed border shorthand. */
.ems-note.ems-note table{border-collapse:collapse!important;border:1px solid #d9dfe3!important}
.ems-note.ems-note table th,.ems-note.ems-note table td{border:1px solid #d9dfe3!important;padding:10px 12px!important;vertical-align:top}
.ems-note.ems-note table th{background:#f3f5f7!important}
.ems-note.ems-note [role="radio"],.ems-note.ems-note [role="checkbox"]{display:inline-flex!important;position:relative;flex:0 0 16px;width:16px;height:16px;min-width:16px;min-height:16px;padding:0!important;border:1px solid #687580!important;align-items:center!important;justify-content:center!important;background:#fff!important}
.ems-note.ems-note [role="radio"]{border-radius:50%!important}
.ems-note.ems-note [role="checkbox"]{border-radius:3px!important}
.ems-note.ems-note [role="radio"][aria-checked="true"]::after{content:"";width:8px;height:8px;border-radius:50%;background:#16766a}
.ems-note.ems-note [role="checkbox"][aria-checked="true"]{background:#16766a!important;color:#fff!important}
.ems-note.ems-note .r-117,.ems-note.ems-note .r-118{width:10px;height:10px;flex:0 0 10px;border-radius:50%!important}
.ems-note.ems-note [data-d-component="divider"]{height:1px;min-height:1px}
.ems-note.ems-note ul>li{display:list-item!important;list-style-type:disc!important}
.ems-note.ems-note ul>li::marker{color:#0d0d0d}
`);
let shell = await readFile(path.join(root, 'bdd-framework/session-3-advanced-playwright-bdd/index.html'), 'utf8');
const start = shell.indexOf('<section aria-label="DIL content"');
const tags = /<\/?section\b[^>]*>/g; tags.lastIndex = start;
let depth = 0, end;
for(let m; (m=tags.exec(shell));) { depth += m[0].startsWith('</') ? -1 : 1; if(!depth){end=tags.lastIndex;break;} }
if(start<0||!end) throw new Error('Missing shell');
shell = shell.slice(0,start)+content+shell.slice(end);
const title = 'Employee Management System — Software Requirements Specification';
const description = 'Complete Employee Management System SRS: requirements, database design, validations, testing scenarios, and development backlog.';
shell = shell.replace(/<title>[\s\S]*?<\/title>/, `<title>${title} | Automation Testing</title>`)
 .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${description}">`)
 .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}">`)
 .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description}">`)
 .replace('/assets/session-3.css','/assets/ems.css')
 .replace('<link rel="stylesheet" href="/assets/ems.css">', '<link rel="stylesheet" href="/assets/ems.css">\n    <link rel="stylesheet" href="/assets/ems-controls.css">\n    <script defer src="/assets/ems.js"></script>')
 .replace(/\s*<link rel="stylesheet" href="\/assets\/session-1.css">/,'')
 .replace(/\s*<script defer="" src="\/assets\/session-3.js"><\/script>/,'');
const dir=path.join(root,'employee-management-system/software-requirements-specification');
await mkdir(dir,{recursive:true}); await writeFile(path.join(dir,'index.html'),shell.trimEnd()+'\n');
console.log({headings:heading,images:source.images.length,codes:source.codes.length});
