# LLM Documentation Hub

A static, multi-collection documentation hub for coding agents and chat assistants. Every collection is published as an [llms.txt](https://llmstxt.org/) index with per-page Markdown files plus an optional single-file full-text bundle. The repository is designed to be hosted with GitHub Pages.

## Repository layout

```text
.
├── .github/workflows/validate.yml   # CI: rebuild the hub archive and validate links
├── .gitattributes                   # Enforce LF line endings
├── .nojekyll                        # Serve Markdown files as static files on GitHub Pages
├── AGENTS.md                        # Instructions for coding agents working in this repo
├── README.md
├── index.html                       # Human-readable landing page
├── llms.txt                         # Root hub index
├── llms-full.txt                    # Generated full-text archive of every collection
├── collections/
│   ├── codemirror/
│   │   ├── llms.txt                 # Collection index
│   │   ├── llms-full.txt            # Collection full-text bundle
│   │   ├── docs/*.md                # 4 reference pages
│   │   └── examples/*.md            # 23 example pages
│   └── prosemirror/
│       ├── llms.txt                 # Collection index
│       ├── llms-full.txt            # Collection full-text bundle
│       ├── docs/*.md                # 2 reference pages
│       └── examples/*.md            # 13 example pages
├── scripts/
│   ├── build-hub-full.mjs           # Rebuild llms-full.txt from collections/
│   └── validate.mjs                 # Validate indexes, links, and page conventions
└── templates/
    └── collection/
        ├── llms.txt                 # Template for a new collection index
        └── llms-full.txt            # Template for a new collection full-text bundle
```

## Current collections

| Collection | Index | Full text | Pages |
| --- | --- | --- | --- |
| ProseMirror | `collections/prosemirror/llms.txt` | `collections/prosemirror/llms-full.txt` | 15 |
| CodeMirror | `collections/codemirror/llms.txt` | `collections/codemirror/llms-full.txt` | 27 |

The hub index is `llms.txt`, and the generated archive of every collection is `llms-full.txt` (42 pages).

## Add a new collection

1. Copy the template directory:

   ```powershell
   Copy-Item -Recurse templates/collection collections/<slug>
   ```

   Use a lowercase, URL-safe slug such as `effect`, `htmx`, or `pytest`.

2. Replace the `{{...}}` placeholders in `collections/<slug>/llms.txt` and `collections/<slug>/llms-full.txt`.

3. Add page files under `collections/<slug>/docs/` or `collections/<slug>/examples/`. Each page should:

   - start with an H1 title
   - contain a `Source: <original URL>` line
   - be linked from `collections/<slug>/llms.txt`
   - be included in `collections/<slug>/llms-full.txt`, separated by a blank line, `---`, and another blank line

4. Add the collection to the root `llms.txt`:

   - under `## Documentation Collections`, add `- [Name](collections/<slug>/llms.txt): Short description`
   - under `## Full-Text Bundles`, add `- [Name full text](collections/<slug>/llms-full.txt): All N Name pages combined into one Markdown file`

5. Add a collection card and links to `index.html`.

6. Rebuild the combined archive and validate everything:

   ```powershell
   node scripts/build-hub-full.mjs
   node scripts/validate.mjs
   ```

## Collection conventions

- `llms.txt` follows the llms.txt v2.1 structure: H1 title, blockquote summary, guidance before the first H2, then H2 sections with short summaries and Markdown link lists (`- [name](path.md): notes`).
- Use relative links inside each collection. Do not add a hard-coded `Base URL:` line; relative links resolve against each `llms.txt` file's published URL and remain portable across GitHub Pages project paths and custom domains.
- Keep `.nojekyll` at the repository root so GitHub Pages serves `.md` files directly instead of processing them through Jekyll.
- `llms-full.txt` is optional for consumers to fetch and is intended only for clients that cannot follow per-page links.
- Do not commit credentials, tokens, or deployment secrets.

## Publish with GitHub Pages

1. Create a public GitHub repository and push this directory to `main`.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.

The published URLs are:

```text
https://<user-or-org>.github.io/<repo>/llms.txt
https://<user-or-org>.github.io/<repo>/collections/prosemirror/llms.txt
https://<user-or-org>.github.io/<repo>/collections/codemirror/llms.txt
https://<user-or-org>.github.io/<repo>/collections/prosemirror/docs/guide.md
```

If the repository is named `<user-or-org>.github.io`, or a custom domain is configured, the index is available at the site root:

```text
https://<user-or-org>.github.io/llms.txt
https://docs.example.com/llms.txt
```

## Use with OpenCode

### Direct URL

Give OpenCode the published hub index URL:

```text
Fetch https://<user-or-org>.github.io/<repo>/llms.txt and use it to find
the documentation needed for this task. Follow the link to the relevant
collection's llms.txt, then fetch only the pages you need.
```

OpenCode's `webfetch` tool retrieves a direct URL as Markdown, and relative links resolve against the URL of the file they appear in.

### Git reference

Register this repository as a reference in a consuming project's `opencode.jsonc` so OpenCode can read and search the Markdown files directly:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "references": {
    "llms-hub": {
      "repository": "<user-or-org>/<repo>",
      "branch": "main",
      "description": "Multi-collection LLM documentation hub. Start with llms.txt, choose a collection, and load only the pages needed."
    }
  }
}
```

Then ask OpenCode to inspect the reference:

```text
Read llms.txt from the llms-hub reference, then load only the pages relevant to this task.
```

### Other agents

In a consuming project's `AGENTS.md` (or equivalent rules file), add a pointer to the published hub index:

```md
## LLM documentation hub

For supported library documentation, fetch:
https://<user-or-org>.github.io/<repo>/llms.txt

Use the hub index to choose a collection and page. Avoid loading
`llms-full.txt` unless a single-file corpus is explicitly needed.
```

## Validation and automation

Run locally before committing:

```powershell
node scripts/build-hub-full.mjs
node scripts/validate.mjs
```

`.github/workflows/validate.yml` runs both scripts on pushes and pull requests and fails if `llms-full.txt` is out of date or any index link is broken.

## Notes

- GitHub Pages does not support custom HTTP `Link:` response headers. The hub works through direct URLs, relative links, and the `index.html` landing page. Use Cloudflare Pages or Netlify if `rel="describedby"` response headers are required.
- For private documentation, use an authenticated host such as Cloudflare Pages with Access, or keep the repository private and consume it through an authenticated Git reference.
