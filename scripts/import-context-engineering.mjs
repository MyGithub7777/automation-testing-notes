import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(path.join(root, 'reference/context-engineering-capture.json'), 'utf8'));
if (source.html.includes('[Truncated]')) throw new Error('Incomplete source');
const rules = [];
let heading = 0;
function compile(capture, prefix, isMain = false) {
  let index = 0;
  const sourceHtml = capture.html.replace(/<!--[^]*?-->/g, '');
  const comparisonStart = isMain ? sourceHtml.indexOf('<div', sourceHtml.indexOf('What changed?')) : -1;
  const comparisonEnd = isMain ? sourceHtml.indexOf('Prompt Engineering and Context Engineering are not replacements') : -1;
  const html = sourceHtml.replace(/<([a-z][\w:-]*)\b([^>]*?)(\/?)>/gi, (tag, name, attrs, close, offset) => {
    const n = index++;
    const style = capture.styles[n];
    if (!style) throw new Error(`Missing style ${prefix}-${n}`);
    const filtered = style.filter(([p]) => p !== 'grid-template-columns');
    const grid = style.find(([p]) => p === 'grid-template-columns')?.[1];
    if (grid && grid !== 'none') filtered.push(['grid-template-columns', `repeat(${grid.trim().split(/\s+/).length},minmax(0,1fr))`]);
    // Preserve the comparison's authored percentages and bar heights, rather
    // than allowing the colored segments to shrink to their label widths.
    if (isMain && offset >= comparisonStart && offset < comparisonEnd) {
      const inline = attrs.match(/\sstyle="([^"]*)"/)?.[1] || '';
      for (const property of ['width','height']) {
        const value = inline.match(new RegExp(`(?:^|;)\\s*${property}:\\s*([^;]+)`))?.[1];
        if (value) filtered.push([property,value]);
      }
      if (offset === comparisonStart) attrs += ' data-context-comparison=""';
      if (attrs.includes('data-d-has-height')) attrs += ' data-context-bar=""';
    }
    rules.push(`.context-note .${prefix}-${n},.context-note.${prefix}-${n}{${filtered.map(([p,v]) => `${p}:${v}`).join(';')}}`);
    attrs = attrs.replace(/\sclass="[^"]*"/g, '').replace(/\sstyle="[^"]*"/g, '');
    if (isMain && /^h[1-3]$/.test(name)) attrs = attrs.replace(/\sid="[^"]*"/g, '') + ` id="${heading++ === 0 ? '_top' : `context-heading-${heading}`}"`;
    if (isMain && n === 0) attrs += ' aria-label="Context Engineering lesson"';
    return `<${name}${attrs} class="${prefix}-${n}${isMain && n === 0 ? ' shared-snapshot context-note' : ''}"${close}>`;
  });
  if (index !== capture.styles.length) throw new Error('Capture node mismatch');
  return html.replace(/<table\b/g, '<div class="context-table-scroll"><table').replace(/<\/table>/g, '</table></div>');
}
let content = compile(source, 'ce', true);
// Remove the shared-chat follow-up suggestions, retaining all lesson text.
const suggestion = content.indexOf('>If you want, I can:</p>');
if (suggestion >= 0) {
  const paragraph = content.lastIndexOf('<p', suggestion);
  content = content.slice(0, paragraph) + '</div></div>';
}
content = content.replace(/href="\/cdn\/[^"#]+#/g, 'href="/assets/prompt-engineering/icons.svg#');
const variants = Object.fromEntries(Object.entries(source.variants).map(([key, value]) => [key, compile(value, `ce-${key}`)]));
let shell = await readFile(path.join(root, 'bdd-framework/session-3-advanced-playwright-bdd/index.html'), 'utf8');
const start = shell.indexOf('<section aria-label="DIL content"');
const tags = /<\/?section\b[^>]*>/g;
tags.lastIndex = start;
let depth = 0, end;
for (let m; (m = tags.exec(shell));) { depth += m[0].startsWith('</') ? -1 : 1; if (!depth) { end = tags.lastIndex; break; } }
if (start < 0 || !end) throw new Error('Missing shell');
shell = shell.slice(0, start) + content + shell.slice(end);
const title = 'Part 1 – Fundamentals & Context Management';
const escaped = title.replaceAll('&', '&amp;');
shell = shell.replace(/<title>[^]*?<\/title>/, `<title>${escaped} | Context Engineering | Automation Testing</title>`)
  .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, '$1Phase 3 – Context Engineering. Part 1 – Fundamentals &amp; Context Management.')
  .replace(/(<meta property="og:title" content=")[^"]*/g, `$1${escaped}`)
  .replace('/assets/session-3.css', '/assets/context-engineering.css')
  .replace('<link rel="stylesheet" href="/assets/context-engineering.css">', '<link rel="stylesheet" href="/assets/context-engineering.css">\n    <link rel="stylesheet" href="/assets/context-tables.css">')
  .replace('/assets/session-3.js', '/assets/context-engineering.js')
  .replace(/\s*<link rel="stylesheet" href="\/assets\/session-1.css">/, '')
  .replace(/\s*<script defer="" src="\/assets\/session.js"><\/script>/, '')
  .replace(/<h1 id="_top"[^>]*>[^]*?<\/h1>/, `<h1>${escaped}</h1>`);
const route = 'context-engineering/fundamentals-and-context-management';
await mkdir(path.join(root, route), { recursive: true });
await writeFile(path.join(root, route, 'index.html'), shell.trimEnd() + '\n');
await writeFile(path.join(root, 'assets/context-engineering.css'), rules.join('\n') + `
.context-note{width:100%;min-width:0;background:#fff;color:#0d0d0d;padding:clamp(12px,2vw,24px)}
.context-note *{min-width:0;box-sizing:border-box}
.context-note img{max-width:100%;height:auto;object-fit:contain}
.context-note svg{max-width:100%}
.context-note table{border-collapse:collapse;width:100%}
.context-note .context-table-scroll{max-width:100%;overflow-x:auto}
.context-note [data-d-component=table]{width:100%;max-width:100%;margin-inline:0}
.context-note [data-d-table-viewport]{max-width:100%;overflow-x:auto}
.context-note [data-d-component=divider]{height:1px;box-sizing:content-box;background:#ddd;background-clip:content-box}
.context-note h1,.context-note h2,.context-note h3{scroll-margin-top:6rem}
.context-note [role=radio]{width:16px;height:16px;border:1px solid #777;border-radius:50%;cursor:pointer;padding:0;flex-shrink:0}
.context-note [role=radio][aria-checked=true]{background:#0d0d0d;box-shadow:inset 0 0 0 3px #fff}
.context-note [role=radio] span{display:none}
.context-note [data-d-component=radio] label{cursor:pointer}
main:has(.context-note)>.content-panel:first-child{display:none}
@media(max-width:600px){.context-note [data-d-component=row]{flex-wrap:wrap}.context-note [data-d-component=grid]{grid-template-columns:minmax(0,1fr)!important}}
`);
await writeFile(path.join(root, 'assets/context-engineering.js'), `(() => {
  const note = document.querySelector('.context-note');
  if (!note) return;
  const group = note.querySelector('[role=radiogroup]');
  const original = group.parentElement.outerHTML;
  const variants = ${JSON.stringify(variants)};
  function bind(card) {
    const radios = [...card.querySelectorAll('[role=radio]')];
    const select = value => {
      const template = document.createElement('template');
      template.innerHTML = value === 'conflict' ? original : variants[value];
      const next = template.content.firstElementChild;
      card.replaceWith(next);
      bind(next);
      next.querySelector('[value=' + value + ']').focus();
    };
    radios.forEach((radio, i) => {
      radio.tabIndex = radio.getAttribute('aria-checked') === 'true' ? 0 : -1;
      radio.addEventListener('click', () => select(radio.value));
      radio.addEventListener('keydown', event => {
        if (['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(event.key)) {
          event.preventDefault();
          select(radios[(i + (['ArrowUp','ArrowLeft'].includes(event.key) ? -1 : 1) + radios.length) % radios.length].value);
        }
      });
    });
  }
  bind(group.parentElement);
})();\n`);
console.log(`Imported ${heading} headings and ${source.images.length} original diagrams/images.`);
