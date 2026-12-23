# Project instructions

This repository is a general, static LLM documentation hub. The hub index lives at `collections/llms.txt`. Each documentation collection lives under `collections/<slug>/` and is published as an `llms.txt` index, per-page Markdown files, and an `llms-full.txt` bundle. Current collections: ProseMirror and CodeMirror.

## Repository layout

- `collections/llms.txt`: hub index listing every collection index and full-text bundle
- `collections/<slug>/llms.txt`: collection index
- `collections/<slug>/llms-full.txt`: all pages in that collection
- `collections/<slug>/docs/*.md`, `collections/<slug>/examples/*.md`: individual pages
- `skills/index.json`: OpenCode HTTP skills catalog
- `skills/<name>/SKILL.md`: catalogued skill files
- `index.html`: GitHub Pages landing page
- `scripts/validate.mjs`: validates the hub, collection indexes, links, page conventions, and skills catalog
- `templates/collection/`: starting point for a new collection
- `.nojekyll`: disables Jekyll so GitHub Pages serves Markdown files as static files
- `.github/workflows/validate.yml`: CI validation for pushes and pull requests
- There is intentionally no root `llms.txt` or root `llms-full.txt`; the hub index is `collections/llms.txt`.

## Using the documentation

- Start at `collections/llms.txt`, choose the relevant collection, then follow only the links needed for the current task.
- Prefer per-page Markdown files. Use a collection's `llms-full.txt` only when a client needs that collection in one fetch.
- Each page starts with an H1 title and a `Source:` line pointing to the original page.
- Relative links in an index resolve against that index file's own URL. For example, `collections/prosemirror/llms.txt` resolves `docs/guide.md` to `collections/prosemirror/docs/guide.md`.

## Editing this repository

- Keep files UTF-8 encoded with LF line endings.
- Keep `.nojekyll` at the repository root.
- Keep all `llms.txt` files compliant with the llms.txt v2.1 format:
  - one H1 title at the top
  - a blockquote summary before the first H2
  - guidance in paragraphs, lists, code blocks, or H3+ headings before the first H2
  - H2 sections containing a short summary and Markdown link lists in the form `- [name](url): optional notes`
- Use relative links within the repository. Do not add root-relative links (`/...`) or a hard-coded `Base URL:` line unless a fixed deployment root is explicitly required.
- Every Markdown page file in a collection must be linked from that collection's `llms.txt`, must start with an H1, and must include a `Source:` line.
- Every collection's `llms-full.txt` must contain one H1 header followed by its page sections separated by `---`; the number of `Source:` lines must match the number of page files.
- Keep `skills/index.json` valid for OpenCode HTTP catalogs:
  - each skill entry has a lowercase kebab-case `name`, a non-empty `version`, and a `files` array of safe relative paths
  - every listed file exists under `skills/<name>/`
  - the entry includes `SKILL.md` or `<name>.md` starting with frontmatter containing `name` and `description`
  - every directory under `skills/` is listed in `skills/index.json`
  - increment `version` whenever any skill file changes so OpenCode refreshes its cache
- When adding a collection:
  1. Copy `templates/collection/` to `collections/<slug>/` and fill in the placeholders.
  2. Add linked pages and include them in the collection's `llms-full.txt`.
  3. Add the collection's `llms.txt` and `llms-full.txt` links to `collections/llms.txt` and add a card to `index.html`.
  4. Optionally add a skill under `skills/<name>/SKILL.md` and list it in `skills/index.json`.
  5. Run `node scripts/validate.mjs` and fix any reported errors.
- Do not commit credentials, tokens, or deployment secrets.
