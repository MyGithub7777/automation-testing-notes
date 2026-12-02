import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(path.join(root, 'reference/playwright-ai-result.json'), 'utf8'));
if (source.html.length !== source.htmlLength || source.html.includes('[Truncated]')) throw new Error('Incomplete capture');
const title = 'Playwright MCP and Playwright CLI Agent – Complete Notes';
const description = 'Complete notes on Playwright MCP, Playwright CLI, Codex, installation, verification, browser automation and TypeScript test generation.';
const route = 'playwright/mcp-and-cli-agent';
let content = source.html.replace(/<div class="p-166"[\s\S]*$/, '</div>');
content = content.replace(/<button\b[^>]*aria-label="(?:Checking Favorites status|Open [^"]*)"[^>]*>[\s\S]*?<\/button>/g, '');
content = content.replace('class="p-0"', 'class="p-0 shared-snapshot playwright-ai-note"')
  .replaceAll('/cdn/assets/sprites-core-37e39bb5.svg', '/images/ems-sprites.svg');
let heading = 0;
content = content.replace(/<(h[123])\b([^>]*)>/g, (_, tag, attrs) => `<${tag}${attrs} id="${++heading === 1 ? '_top' : `playwright-ai-heading-${heading}`}">`);
let codeIndex = 0;
content = content.replaceAll('id="code-block-viewer"', () => `id="playwright-ai-code-${++codeIndex}"`);
const rules = source.styles.map((style, i) => {
  style = style.replace(/grid-template-columns:((?:[\d.]+px\s*)+)(;|$)/g, (_, tracks, end) => `grid-template-columns:repeat(${tracks.trim().split(/\s+/).length},minmax(0,1fr))${end}`);
  style = style.replace(/margin:([^;]*)/g, (_, value) => 'margin:' + value.replace(/-[\d.]+px/g, '0px'));
  return `.playwright-ai-note .p-${i},.playwright-ai-note.p-${i}{${style.split(';').filter(Boolean).map(d => d + '!important').join(';')}}`;
});
await writeFile(path.join(root, 'assets/playwright-ai.css'), rules.join('\n') + `
.shared-snapshot.playwright-ai-note{width:100%;min-width:0;background:#fff!important;color:#0d0d0d!important;padding:clamp(12px,2vw,24px);box-sizing:border-box}
.playwright-ai-note *{min-width:0;box-sizing:border-box}
.playwright-ai-note [data-d-table-viewport]{overflow-x:auto;max-width:100%;padding-inline:0!important}
.playwright-ai-note.playwright-ai-note table{width:100%;border-collapse:collapse!important}
.playwright-ai-note.playwright-ai-note th,.playwright-ai-note.playwright-ai-note td{border:1px solid #d9dfe3!important;padding:10px 12px!important}
.playwright-ai-note pre{max-width:100%;overflow-x:auto!important}
.playwright-ai-note img{max-width:100%;height:auto}
.playwright-ai-note svg{flex-shrink:0}
.playwright-ai-note [aria-hidden="true"][style*="left: 0px"]{display:none!important}
.playwright-ai-note [role="checkbox"]{width:18px;height:18px;flex:0 0 18px;border:1px solid #687580!important;border-radius:3px!important;background:white!important}
.playwright-ai-note [role="checkbox"][aria-checked="true"]{background:#16766a!important;color:white!important}
.playwright-ai-note [role="checkbox"][aria-checked="true"]::after{content:'✓'}
.playwright-ai-note [role="checkbox"] svg{display:none}
.playwright-ai-note h1,.playwright-ai-note h2,.playwright-ai-note h3{scroll-margin-top:6rem}
main:has(.playwright-ai-note)>.content-panel:first-child{display:none}
`);
let shell = await readFile(path.join(root, 'bdd-framework/ai-driven-automation-roadmap/index.html'), 'utf8');
// Replace the complete imported section using its balanced outer div.
const contentStart = shell.indexOf('<section class="r-0 shared-snapshot');
const tag = 'section';
const tags = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'g'); tags.lastIndex = contentStart;
let depth = 0, contentEnd;
for (let m; (m = tags.exec(shell));) { depth += m[0].startsWith('</') ? -1 : 1; if (!depth) { contentEnd = tags.lastIndex; break; } }
if (contentStart < 0 || !contentEnd) throw new Error('Missing shell');
shell = shell.slice(0, contentStart).replace('id="_top"', 'id="page-title"') + content + shell.slice(contentEnd);
shell = shell.replace(/<title>[\s\S]*?<\/title>/, `<title>${title} | Automation Testing</title>`)
 .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${description}">`)
 .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}">`)
 .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description}">`)
 .replace('/assets/roadmap.css', '/assets/playwright-ai.css')
 .replace('</head>', '    <link rel="stylesheet" href="/assets/playwright-ai-layout.css">\n  </head>')
 .replace('</head>', '    <script defer src="/assets/playwright-ai.js"></script>\n  </head>');
await mkdir(path.join(root, route), { recursive: true });
await writeFile(path.join(root, route, 'index.html'), shell);
console.log({ headings: heading, codes: source.codes.length, images: source.images.length });
