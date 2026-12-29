import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
const root = path.resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(path.join(root, 'reference/context-retrieval-capture.json'), 'utf8'));
if (source.html.includes('[Truncated]')) throw new Error('Incomplete source');
const rules = [];
let heading = 0;
function compile(capture, prefix, main = false) {
  let index = 0;
  let html = capture.html.replace(/<!--[^]*?-->/g, '').replace(/<([a-z][\w:-]*)\b([^>]*?)(\/?)>/gi, (tag, name, attrs, close) => {
    const n = index++, style = capture.styles[n];
    if (!style) throw new Error(`Missing style ${prefix}-${n}`);
    const filtered = style.filter(([p]) => p !== 'grid-template-columns');
    const grid = style.find(([p]) => p === 'grid-template-columns')?.[1];
    if (grid && grid !== 'none') filtered.push(['grid-template-columns', `repeat(${grid.trim().split(/\s+/).length},minmax(0,1fr))`]);
    const inline = attrs.match(/\sstyle="([^"]*)"/)?.[1] || '';
    for (const prop of ['width','height','max-width','flex','flex-grow','flex-shrink','overflow']) {
      const val = inline.match(new RegExp(`(?:^|;)\\s*${prop}:\\s*([^;]+)`))?.[1];
      if (val) filtered.push([prop,val]);
    }
    rules.push(`.retrieval-note .${prefix}-${n},.retrieval-note.${prefix}-${n}{${filtered.map(([p,v]) => `${p}:${v}`).join(';')}}`);
    attrs = attrs.replace(/\sclass="[^"]*"/g, '').replace(/\sstyle="[^"]*"/g, '');
    if (main && /^h[1-3]$/.test(name)) attrs = attrs.replace(/\sid="[^"]*"/g, '') + ` id="${heading++ === 0 ? '_top' : `retrieval-heading-${heading}`}"`;
    if (main && n === 0) attrs += ' aria-label="Context Engineering retrieval lesson"';
    return `<${name}${attrs} class="${prefix}-${n}${main && n === 0 ? ' shared-snapshot retrieval-note' : ''}"${close}>`;
  });
  if (index !== capture.styles.length) throw new Error('Capture node mismatch');
  // Shared-chat media controls are not part of the lesson.
  html = html.replace(/<button\b[^>]*aria-label="(?:Add to Favorites|Open [^"]*)"[^>]*>[^]*?<\/button>/g, '');
  html = html.replace(/<div\b[^>]*aria-hidden="true"[^>]*><\/div>/g, '');
  html = html.replace(/href="\/cdn\/[^"#]+#/g, 'href="/assets/prompt-engineering/icons.svg#');
  return html.replace(/<table\b/g, '<div class="retrieval-table-scroll"><table').replace(/<\/table>/g, '</table></div>');
}
let content = compile(source, 'cr', true);
const suggestion = content.indexOf('>If you want, I can:</p>');
if (suggestion >= 0) content = content.slice(0, content.lastIndexOf('<p', suggestion)) + '</div></div>';
const templates = {};
for (const [name,capture] of Object.entries(source.interactionStates)) templates[name] = compile(capture, `cr-${name}`);
templates.questions = source.quizStates.map((choices,i) => choices.map((capture,j) => compile(capture, `cr-q${i}-${j}`)));
// Extract only the two literal data arrays from the preserved original interaction source.
function literal(name) {
  const match = source.behavior.dil.match(new RegExp(`const ${name}=__dilSafe\\(\\(\\)=>\\((\\[[^]*?\\])\\),undefined\\)`));
  if (!match) throw new Error(`Missing original ${name}`);
  return vm.runInNewContext(match[1], Object.create(null), {timeout:1000});
}
const data = {templates, docs:literal('docs'), questions:literal('questions')};
let shell = await readFile(path.join(root,'context-engineering/fundamentals-and-context-management/index.html'),'utf8');
const start = shell.indexOf('<div dir="auto"');
// Replace the complete imported root using balanced div tags.
const tags = /<\/?div\b[^>]*>/g; tags.lastIndex = start;
let depth=0, finish;
for(let m;(m=tags.exec(shell));){depth+=m[0].startsWith('</')?-1:1;if(!depth){finish=tags.lastIndex;break;}}
if(start<0||!finish)throw new Error('Lesson shell missing');
shell = shell.slice(0,start)+content+shell.slice(finish);
const title='Part 2 – Retrieval &amp; Integrations';
shell = shell.replace(/<title>[^]*?<\/title>/,`<title>${title} | Context Engineering | Automation Testing</title>`)
  .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,'$1Phase 3 – Context Engineering. Part 2 – Retrieval &amp; Integrations: grounding, RAG, search, tool calling and MCP.')
  .replace(/(<meta property="og:title" content=")[^"]*/g,`$1${title}`)
  .replace('/assets/context-engineering.css','/assets/context-retrieval.css')
  .replace('<script defer="" src="/assets/context-engineering.js"></script>','<script defer="" src="/assets/context-retrieval-data.js"></script>\n    <script defer="" src="/assets/context-retrieval.js"></script>')
  .replace(/<h1>Part 1[^]*?<\/h1>/,`<h1>${title}</h1>`);
const route='context-engineering/retrieval-and-integrations';
await mkdir(path.join(root,route),{recursive:true});
await writeFile(path.join(root,route,'index.html'),shell.trimEnd()+'\n');
await writeFile(path.join(root,'assets/context-retrieval-data.js'),'window.CONTEXT_RETRIEVAL = '+JSON.stringify(data)+';\n');
await writeFile(path.join(root,'assets/context-retrieval.css'),rules.join('\n')+`
.retrieval-note{width:100%;min-width:0;background:#fff;color:#0d0d0d;padding:clamp(12px,2vw,24px)}
.retrieval-note *{min-width:0;box-sizing:border-box}
.retrieval-note img{max-width:100%;height:auto}
.retrieval-note svg{max-width:100%;flex-shrink:0}
.retrieval-note [data-d-component=table]{width:100%;max-width:100%;margin-inline:0}
.retrieval-note .retrieval-table-scroll,.retrieval-note [data-d-table-viewport]{max-width:100%;overflow-x:auto}
.retrieval-note table{width:100%;border-collapse:collapse}
.retrieval-note [data-d-component=divider]{height:1px;box-sizing:content-box;background-clip:content-box}
.retrieval-note h1,.retrieval-note h2,.retrieval-note h3{scroll-margin-top:6rem}
.retrieval-note button,.retrieval-note label[for]{cursor:pointer}
.retrieval-note button[data-d-component=button]{border:1px solid #ddd;border-radius:9999px}
.retrieval-note button:focus-visible,.retrieval-note input:focus-visible{outline:2px solid #2563eb;outline-offset:3px}
.retrieval-note [data-search] [role=radiogroup]{display:flex;position:relative}
.retrieval-note [data-search] [role=radiogroup]>div{display:none}
.retrieval-note [data-search] [role=radio]{flex:1;border:0;padding:10px 12px;border-radius:9999px;background:transparent;min-width:0;white-space:nowrap}
.retrieval-note [data-search] [role=radio][aria-checked=true]{background:#e8e8e8}
.retrieval-note [data-d-component=input]{width:100%;padding:12px 16px;border:1px solid #ccc;border-radius:9999px;background:#fff}
.retrieval-note [role=checkbox]{width:18px;height:18px;flex:0 0 18px;border:1px solid #777;border-radius:4px;padding:0;display:inline-flex;align-items:center;justify-content:center}
.retrieval-note [role=checkbox][aria-checked=true]{background:#0d0d0d;border-color:#0d0d0d;color:white}
.retrieval-note [data-check-progress]{height:6px;border-radius:9999px;background:#eee;overflow:hidden}
.retrieval-note [data-check-fill]{height:6px;background:#16a34a;border-radius:9999px}
.retrieval-note [data-live-status]{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%)}
main:has(.retrieval-note)>.content-panel:first-child{display:none}
@media(max-width:600px){.retrieval-note [data-d-component=row]{flex-wrap:wrap}.retrieval-note [data-d-component=grid]{grid-template-columns:minmax(0,1fr)!important}}
`);
console.log(`Imported ${heading} headings, ${source.images.length} images/diagrams and all interaction states.`);
