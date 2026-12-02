# Rules for creating and updating documentation

These rules apply to every tutorial, imported note, and documentation page in
`AdvancedAutomationNotes-HTML`. Follow the user's current instructions when
they explicitly request a different result.

## Understand the project before editing

- Read `README.md`, the relevant existing page, and its styles and scripts.
- This is a plain HTML, CSS, and JavaScript website. Keep the existing static
  architecture and retained `data-astro-cid-*` layout hooks.
- Work in this project. Leave the sibling Astro project and
  `astro-project-backup/` unchanged unless specifically requested.

## Preserve the supplied document

- Preserve the original teaching text, section order, headings, lists, tables,
  code examples, and intentional line breaks. Do not summarize, invent content,
  or rewrite instructions while importing or fixing layout.
- Keep the original font families, sizes, weights, colors, and note formatting.
  Adjust the surrounding page layout to provide space instead of reducing fonts.
- Preserve code indentation, blank lines, and characters exactly inside `pre`
  and `code`. Escape HTML characters without changing the rendered code.
- Preserve images and flowcharts, including their SVG paths, labels, arrows,
  arrowheads, connectors, branches, colors, and proportions. Reuse original
  assets and embedded SVG sources; do not redraw or replace them for convenience.
- Responsive resizing may change available width, but must not distort images,
  disconnect arrows, reorder flowchart branches, or clip labels.
- Keep relevant copy controls and other note interactions working. ChatGPT
  interface controls and follow-up suggestions are not part of the teaching note.
- Preserve source content and asset records under `reference/` when importing,
  so text, code, images, and diagrams can be compared later. Keep reference
  material out of the published website. Ensure any retained importer has its
  necessary source capture available in version control.

## Use the finalized website layout

- Reuse the shared document shell, header, navigation, search, theme selection,
  and table of contents. Use `assets/app.js` and `assets/app.css` for shared
  behavior and layout; avoid duplicating that behavior in individual pages.
- Keep the menu button on the left of the header at desktop and mobile sizes.
- On desktop (at least `50rem`), clicking the menu must hide or restore the left
  sidebar. Hiding it must remove its reserved space and move the main content
  into that area. Remember the choice between pages and reloads.
- Keep the native mobile popover menu and its open/close behavior functional.
  Maintain accessible button names, `aria-controls`, and `aria-expanded`.
- On wide screens (at least `72rem`), keep the right "On this page" column
  compact at `18rem`. Let the main content use the remaining width with normal
  page padding. Do not let the right column grow to consume unused reading space.
- Avoid a narrow fixed-width article leaving a large empty gap beside the right
  panel. Keep the main content aligned to the left of its available area.
- At smaller widths, retain the existing mobile table of contents. Prevent
  horizontal page overflow; allow code blocks and wide tables to scroll locally.
- Layout changes must preserve note typography and diagram proportions.

## Isolate imported styles and protect SVG rendering

- Scope each imported note's presentation to that note. Do not change other
  documents' formatting to make a new import work.
- Do not blindly copy another session's stylesheet links. In particular,
  `assets/session-1.css` contains `all: revert`, which can clear the SVG `d`
  presentation property and make paths and arrows disappear on a new page.
  The roadmap deliberately uses its own isolated stylesheet instead.
- Keep original SVG presentation attributes, including `viewBox`, `d`, `fill`,
  `stroke`, and marker references. Verify actual rendering, not just DOM presence.
- Do not turn measured desktop widths or grid track sizes from a computed-style
  capture into permanent fixed widths. Preserve relative tracks and sizing so
  nested grids and diagram branches fit smaller screens.
- Keep the normal-whitespace rule in `assets/app.css` for ordinary note HTML,
  while preserving whitespace inside `pre` and its descendants. Use semantic
  elements, margins, gaps, and intentional `br` elements for spacing.

## Integrate each new document

- Create the page as `<subject>/<topic>/index.html` using the existing shell.
- Update the page title, description, social metadata, and visible title.
- Give headings unique IDs, retain the `_top` overview anchor, and verify the
  generated table of contents links to the correct sections.
- Register the page in `assets/site-data.js` with its title, URL, subject, and
  order. Update the matching homepage learning-path count/link.
- Keep source HTML editable. Do not regenerate an existing import from an older
  capture if doing so would overwrite later manual edits.
- After changing website HTML, CSS, or JavaScript, run `npm run build:pages`.
  Treat `docs/` as generated publishing output; do not edit it directly. New
  top-level subject directories must also be included in `scripts/build-pages.mjs`.

## Review before finishing

- Compare the complete teaching text and every code block against the source.
  Confirm the page is complete and contains no truncated capture placeholders.
- Compare original image sources and SVG path data. Check image loading and
  aspect ratios, and visually inspect every flowchart, arrow, connector, branch,
  and label throughout the page.
- Review desktop and mobile layouts, including a wide desktop around `1440px`
  or `1920px`, the `1152px` right-panel breakpoint, and a mobile width around
  `390px`. Check lists, tables, code blocks, and the bottom of the document.
- Test desktop sidebar hide/restore, reclaimed content space, remembered state,
  mobile menu behavior, and the compact right panel. Check for page overflow.
- Verify navigation, search, heading links, and relevant copy/quiz controls.
- Check for browser errors and missing assets. Verify the generated GitHub Pages
  version under `/automation-testing-notes/`, not only the local root route.
- Run appropriate syntax checks and `git diff --check`. Confirm unrelated
  existing pages, images, fonts, and flowcharts were not modified accidentally.
- Report what changed, what was checked, and any remaining limitations. State
  clearly whether changes are local or have been published; do not claim a push
  or deployment happened without verifying it.
