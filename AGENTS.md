# Project instructions

This repository is a general, static LLM documentation hub. Each documentation collection lives under `collections/<slug>/` and is published as an `llms.txt` index, per-page Markdown files, and an `llms-full.txt` bundle. The current collections are ProseMirror and CodeMirror, and the hub is designed to accept additional collections.

## Repository layout

- `llms.txt`: root hub index listing every collection index and full-text bundle
- `llms-full.txt`: generated archive of every collection's pages, rebuilt by `scripts/build-hub-full.mjs`
- `index.html`: human-readable GitHub Pages landing page
- `collections/<slug>/llms.txt`: collection index
- `collections/<slug>/llms-full.txt`: all pages in that collection
- `collections/<slug>/docs/*.md`, `collections/<slug>/examples/*.md`: individual pages
- `scripts/build-hub-full.mjs`: regenerates the root `llms-full.txt` from `collections/*/llms-full.txt`
- `scripts/validate.mjs`: validates the hub, collection indexes, links, and page conventions
- `templates/collection/`: starting point for a new collection
- `.nojekyll`: disables Jekyll so GitHub Pages serves the Markdown files as static files
- `.github/workflows/validate.yml`: CI validation for pushes and pull requests

## Using the documentation

- Start at `llms.txt`, choose the relevant collection, then follow only the links needed for the current task.
- Prefer per-page Markdown files. Use a collection's `llms-full.txt` or the root `llms-full.txt` only when a client needs a complete corpus in one fetch.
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
- Every page Markdown file in a collection must be linked from that collection's `llms.txt`, must start with an H1, and must include a `Source:` line.
- Every collection's `llms-full.txt` must contain one H1 header followed by its page sections separated by `---`; the number of `Source:` lines must match the number of page files.
- When adding a collection:
  1. Copy `templates/collection/` to `collections/<slug>/` and fill in the placeholders.
  2. Add linked pages and include them in the collection's `llms-full.txt`.
  3. Add the collection's `llms.txt` and `llms-full.txt` links to the root `llms.txt` and add a card to `index.html`.
  4. Run `node scripts/build-hub-full.mjs` to regenerate the root `llms-full.txt`.
  5. Run `node scripts/validate.mjs` and fix any reported errors.
- Do not commit credentials, tokens, or deployment secrets.
