# LLM Documentation Hub

A static GitHub Pages hub for LLM-friendly documentation collections. Each collection ships an `llms.txt` index, per-page Markdown, and an optional `llms-full.txt` bundle. Current collections: ProseMirror and CodeMirror.

## Layout

```text
collections/
  llms.txt              # Hub index
  prosemirror/          # llms.txt, llms-full.txt, docs/, examples/
  codemirror/           # llms.txt, llms-full.txt, docs/, examples/
index.html              # Landing page
scripts/validate.mjs    # Validates indexes and links
templates/collection/   # Template for a new collection
```

## Add a collection

1. Copy `templates/collection/` to `collections/<slug>/` and fill in placeholders.
2. Add Markdown pages under `docs/` or `examples/` with an H1 title and `Source:` line. Link them from the collection's `llms.txt` and include them in `llms-full.txt`.
3. Add the collection to `collections/llms.txt` and `index.html`.
4. Run `node scripts/validate.mjs`.

## Use

- Live site: https://stepasidelil.github.io/llms/
- Hub index: https://stepasidelil.github.io/llms/collections/llms.txt
- Repository: https://github.com/StepAsideLiL/llms

The site is served by GitHub Pages from `main` / `/ (root)`. `.nojekyll` serves the Markdown files directly.

For OpenCode, fetch the hub index URL with `webfetch` or register the repository as a Git reference and start at `collections/llms.txt`.

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "references": {
    "llms-hub": {
      "repository": "StepAsideLiL/llms",
      "branch": "main",
      "description": "LLM documentation hub; start at collections/llms.txt."
    }
  }
}
```
