# Project instructions

This repository is a static, LLM-friendly documentation bundle for the ProseMirror rich-text editor and the CodeMirror code editor. It is intended to be published with GitHub Pages and consumed through `llms.txt` files or directly by coding agents.

## Repository layout

- `llms.txt`: root index covering the whole bundle
- `llms-full.txt`: all 42 pages combined into one Markdown file
- `prosemirror/llms.txt`: ProseMirror-specific index
- `prosemirror/llms-full.txt`: all 15 ProseMirror pages
- `prosemirror/docs/*.md`, `prosemirror/examples/*.md`: individual ProseMirror pages
- `codemirror/llms.txt`: CodeMirror-specific index
- `codemirror/llms-full.txt`: all 27 CodeMirror pages
- `codemirror/docs/*.md`, `codemirror/examples/*.md`: individual CodeMirror pages
- `.nojekyll`: disables Jekyll processing so GitHub Pages serves the Markdown files as-is

## Using the documentation

- Start at `llms.txt` (or a library-specific `llms.txt`) and follow only the links relevant to the current task.
- Prefer the per-page Markdown files. Use `llms-full.txt` only when a client needs the entire corpus in a single file.
- Each page starts with an H1 title and a `Source:` line pointing to the original official page.
- Relative links in an `llms.txt` resolve against that file's own URL. On GitHub Pages, for example, `prosemirror/llms.txt` resolves `docs/guide.md` to `prosemirror/docs/guide.md`.

## Editing this repository

- Keep files UTF-8 encoded with LF line endings.
- Keep `.nojekyll` at the repository root. Without it, GitHub Pages may process Markdown files through Jekyll instead of serving them as raw Markdown.
- Keep the `llms.txt` files compliant with the llms.txt v2.1 format:
  - One H1 title at the top.
  - A blockquote summary.
  - Guidance in paragraphs, lists, code blocks, or H3+ headings.
  - H2 sections containing a short summary and markdown link lists in the form `- [name](url): optional notes`.
- Use relative links within each site bundle. Do not add a hard-coded `Base URL:` line unless the deployment location is fixed; omitting it keeps the bundle portable across GitHub Pages project paths and custom domains.
- When adding or moving a page, update the relevant index (`llms.txt`), full-text bundle (`llms-full.txt`), and site-specific indexes as needed.
- Do not commit credentials, tokens, or deployment secrets.
