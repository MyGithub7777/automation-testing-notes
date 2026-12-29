# Automation Testing — plain HTML, CSS, and JavaScript

This independent copy keeps the existing website layout and the Session 1 note formatting. The active site has no Astro, Starlight runtime, React, TypeScript, package dependencies, or build step. Existing static styling has been retained so the design stays consistent.

`astro-project-backup/` is a complete snapshot of the original project, including its source, configuration, dependencies, and generated files. It is a backup, not part of the website. The original sibling project is unchanged. The local server deliberately does not serve this backup or the `reference/` verification directory.

## Run locally

From this folder, run:

```sh
node server.mjs
```

Or use `npm start`. No `npm install` is needed. Open http://127.0.0.1:5181/. The original Astro website keeps port 5180. Search reads local HTML pages, so use this local server or an editor's static server instead of opening the files with `file://`.

## Edit manually

- Homepage: `index.html`.
- Session 1: `bdd-framework/session-1-bdd-cucumber-gherkin/index.html`.
- Shared subjects and page registry: `assets/site-data.js`.
- Additional design changes: `assets/app.css`.
- Existing page layout: `assets/layout.css`.
- Preserved note styles: `assets/session-1.css`.
- Navigation, search, themes, and table of contents: `assets/app.js`.
- Quiz and code copying: `assets/session.js`.

Open the HTML file in VS Code or another text editor. Find the heading or sentence, edit its text, save, and refresh the browser. The note is indented into readable sections. Keep element classes when changing only content; those classes preserve formatting. Text such as `<` and `&` must use HTML escaping (`&lt;` and `&amp;`). Inside `<pre><code>`, preserve indentation and line breaks exactly.

The `data-astro-cid-*` attributes and the named layout wrapper elements are retained CSS hooks from the original visual design. They do not run Astro or require it to be installed. Removing them without updating the matching CSS would change the layout.

Search reads the current registered HTML pages each time the browser loads. Editing a note and refreshing is sufficient; there is no search-index build. The table of contents is generated from existing heading IDs. Give any new heading a unique `id`.

## Add a tutorial

1. Copy the existing tutorial HTML page into a new subject/topic folder as `index.html`.
2. Keep its document shell (header, sidebar, script/style links), but replace only the central note content with your supplied notes. For an ordinary new note, use a normal article with paragraphs, headings, and code blocks; the preserved Session 1 snapshot classes are only needed to reproduce that source's special formatting.
3. Set the document title, description, main heading, and heading IDs.
4. Add `{ title, url, subject, order }` to `pages` in `assets/site-data.js`. Use the subject ID from `subjects`. Navigation and search pick it up automatically.
5. Update the homepage's corresponding learning-path link/count when a new tutorial is available. Set Start Learning to `/typescript/introduction/` once those actual notes are provided.
6. Refresh and check the page, navigation, and search.

No new tutorial content has been invented. The reference JSON records the original shared note's text and 19 code blocks for comparison. Editing it does not edit the published note.

## Static hosting

Deploy the root HTML files, `assets/`, `images/`, `favicon.svg`, and tutorial directories to any static host at the website root. Exclude `astro-project-backup/`, `reference/`, the project requirement documents, and the local server from public deployment. Directory routes have real `index.html` files and work on direct refresh. Use `404.html` as the host's not-found page. No backend or build command is needed.

The public website is hosted on GitHub Pages at https://mygithub7777.github.io/automation-testing-notes/.

## Formatting maintenance note

Imported chat styles used `white-space: pre-line` on paragraphs and layout containers. With manually indented HTML, this renders editor line breaks as unwanted blank lines, including inside lists, tables, and code-block wrappers.

Keep the whitespace normalization rule at the end of `assets/app.css`. Ordinary teaching-note HTML must use normal whitespace; `pre` elements and everything inside them must retain their original whitespace. Use semantic paragraph/list elements, CSS margins or gaps, and explicit `<br>` only where a visible line break is intentional. Do not add blank HTML lines to control visual spacing. Do not remove code indentation or rewrite teaching content to fix a layout issue.

After formatting or editing an imported page, check the full page on desktop and mobile, including lists, tables, diagrams, and code examples. The original Astro project and its backup are separate and should not be changed for this plain HTML site's styling fixes.

## Published BDD sessions

- Session 1: `bdd-framework/session-1-bdd-cucumber-gherkin/index.html`.
- Session 2: `bdd-framework/session-2-playwright-bdd-setup/index.html`.
- Session 3: `bdd-framework/session-3-advanced-playwright-bdd/index.html`.

Each new session keeps its own presentation and interaction files under `assets/session-2.*` or `assets/session-3.*`. Original source text and code-block records are in `reference/session-2.source.json` and `reference/session-3.source.json`. All three sessions are registered in `assets/site-data.js`. Published sessions are available through the Cucumber sidebar; their existing URLs are preserved. Page spacing follows the documented normal-whitespace rule, preserving literal whitespace inside code blocks.


## AI-Driven Automation Roadmap

The shared roadmap note is at `bdd-framework/ai-driven-automation-roadmap/index.html`, registered under BDD Framework. Its isolated presentation is in `assets/roadmap.css`; the original text, computed presentation, code, and embedded SVG image sources are preserved in `reference/roadmap-capture.json`. Run `node scripts/import-roadmap.mjs` only when regenerating this import from its capture; ordinary text edits can be made directly in the HTML.

This page deliberately does not load `session-1.css`: its `all: revert` reset clears the SVG `d` presentation property and hides icon and arrow paths. Preserve SVG path attributes and embedded SVG image sources exactly. The publishing script includes the new page automatically and excludes source captures.

## Employee Management System SRS

The Main navigation includes **Employee Management System → Software Requirements Specification (SRS)** at `employee-management-system/software-requirements-specification/index.html`. The full shared document, code example, and original SVG diagrams are preserved in `reference/ems-capture.json`; the local icon sprite is `images/ems-sprites.svg`. Presentation is isolated in `assets/ems.css`. Run `node scripts/import-ems.mjs` only to regenerate this import from its capture, then `npm run build:pages` to update publishing output.

## AI foundations

The **AI** navigation section includes the complete shared **AI Foundations for QA — Generative AI (GenAI)** lesson at `ai/generative-ai-foundations/index.html`. All 15 topics, original diagrams and image sources, code, activities, quiz options, revision sheet, and next-topic preview are retained. The original capture and computed style records are in `reference/genai-capture.json`, excluded from hosting. Images retain their supplied URLs; embedded vector diagrams remain embedded.

Presentation and classroom controls are isolated in `assets/genai.css` and `assets/genai.js`. `scripts/import-genai.mjs` imports the retained capture; review manual edits before rerunning it. The page is registered for navigation and search, linked from the homepage, and included in `npm run build:pages`.

## Context Engineering

The first **Context Engineering** note is **Part 1 – Fundamentals & Context Management** at `context-engineering/fundamentals-and-context-management/index.html`. The full source capture is retained in `reference/context-engineering-capture.json`. Regenerate it with `node scripts/import-context-engineering.mjs`, then run `npm run build:pages`.

Context Engineering **Part 2 – Retrieval & Integrations** is at `context-engineering/retrieval-and-integrations/index.html`. Its original content, images, presentation, search rules, checklist and quiz states are preserved in `reference/context-retrieval-capture.json`. Regenerate it with `node scripts/import-context-retrieval.mjs`, then run `npm run build:pages`. Interaction handlers are in `assets/context-retrieval.js`.

## Update the GitHub Pages website

After editing the HTML, CSS, or JavaScript, run `npm run build:pages`. This prepares the `docs/` publishing folder with repository-relative asset and navigation paths. Commit and push both the source edits and updated `docs/` to `main`. GitHub Pages automatically publishes `main` → `/docs`. Local development remains `npm start` on port 5181. No frontend framework or package installation is needed. Do not edit generated files in `docs/` directly.
