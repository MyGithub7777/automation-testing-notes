// Rebuild only this imported note from the locally preserved source capture.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(path.join(root, 'reference/roadmap-capture.json'), 'utf8'));
const title = 'Playwright BDD Framework – AI-Driven Automation Roadmap';
const route = 'bdd-framework/ai-driven-automation-roadmap';
if (source.html.length !== source.htmlLength || source.html.includes('[Truncated]')) {
  throw new Error('The source capture is incomplete.');
}
let content = source.html;
// The follow-up suggestion buttons are ChatGPT controls, outside the teaching note.
content = content.replace(/<p\b[^>]*>If you want, I can:[\s\S]*$/, '</section>');
content = content.replace('class="r-0"', 'class="r-0 shared-snapshot roadmap-note"');
let headingIndex = 0;
content = content.replace(/<(h[123])\b([^>]*)>/g, (_, tag, attrs) =>
  `<${tag}${attrs} id="${++headingIndex === 1 ? '_top' : `roadmap-heading-${headingIndex}`}">`);
let codeIndex = 0;
content = content.replace(/<pre\b([^>]*)>/g, (_, attrs) =>
  `<pre${attrs} id="roadmap-code-${++codeIndex}">`);

const rules = source.styles.map((style, index) => {
  // Pixel transform origins are measurements, and have no effect without a transform.
  style = style.replace(/transform-origin:[^;]*;/g, '');
  // Nested grid wrappers report their measured track width, rather than the
  // original auto track. Keep those tracks fluid inside their parent grid.
  style = style.replace(/grid-template-columns:((?:[\d.]+px\s*)+);/g,
    (_, tracks) => `grid-template-columns:repeat(${tracks.trim().split(/\s+/).length},minmax(0,1fr));`);
  const declarations = style.split(';').filter(Boolean).map(s => `${s}!important`).join(';');
  return `.roadmap-note .r-${index},.roadmap-note.r-${index}{${declarations}}`;
});
const css = `/* Original note presentation, isolated from the other sessions. */\n${rules.join('\n')}\n
/* Match the original reading width; allow the same content to fit smaller screens. */
.shared-snapshot.roadmap-note{max-width:672px!important;width:100%!important;margin-inline:auto!important;background:#fff!important;color:#0d0d0d!important}
.roadmap-note pre{max-width:100%!important;overflow-x:auto!important}
.roadmap-note img{max-width:100%!important}
.roadmap-note h1,.roadmap-note h2,.roadmap-note h3{scroll-margin-top:6rem}
main:has(.roadmap-note)>.content-panel:first-child{display:none}
`;
await writeFile(path.join(root, 'assets/roadmap.css'), css);

let shell = await readFile(path.join(root, 'bdd-framework/session-3-advanced-playwright-bdd/index.html'), 'utf8');
const sectionStart = shell.indexOf('<section aria-label="DIL content"');
const tags = /<\/?section\b[^>]*>/g;
tags.lastIndex = sectionStart;
let depth = 0;
let sectionEnd;
for (let match; (match = tags.exec(shell));) {
  depth += match[0].startsWith('</') ? -1 : 1;
  if (depth === 0) { sectionEnd = tags.lastIndex; break; }
}
if (sectionStart < 0 || !sectionEnd) throw new Error('Tutorial shell was not found.');
shell = shell.slice(0, sectionStart) + content + shell.slice(sectionEnd);
shell = shell.replace(/<title>[\s\S]*?<\/title>/, `<title>${title} | Automation Testing</title>`)
  .replace(/<meta name="description"[^>]*>/, '<meta name="description" content="Three roadmaps for a Playwright BDD framework, seven reusable AI skills, and AI agent orchestration.">')
  .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}">`)
  .replace(/<meta property="og:description"[^>]*>/, '<meta property="og:description" content="Framework development, reusable AI skills, and agent orchestration roadmaps.">')
  .replace('/assets/session-3.css', '/assets/roadmap.css')
  .replace(/\s*<link rel="stylesheet" href="\/assets\/session-1.css">/, '')
  .replace(/\s*<script defer="" src="\/assets\/session-3.js"><\/script>/, '')
  .replace(/(<h1 id="_top"[^>]*>)[\s\S]*?(<\/h1>)/, `$1${title}$2`);
await mkdir(path.join(root, route), { recursive: true });
await writeFile(path.join(root, route, 'index.html'), shell);
console.log(`Imported ${headingIndex} headings, ${codeIndex} code blocks, and ${source.images.length} original SVG images.`);
