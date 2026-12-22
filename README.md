# ProseMirror and CodeMirror LLM Documentation

Static Markdown documentation bundle for ProseMirror and CodeMirror, structured for the [llms.txt specification](https://llmstxt.org/) and designed to be hosted with GitHub Pages.

## Contents

```text
llms.txt                         # Root index for both libraries
llms-full.txt                    # All 42 pages in one Markdown file
prosemirror/
  llms.txt                       # ProseMirror index
  llms-full.txt                  # All 15 ProseMirror pages
  docs/                          # Guide and API reference
  examples/                      # 13 example pages
codemirror/
  llms.txt                       # CodeMirror index
  llms-full.txt                  # All 27 CodeMirror pages
  docs/                          # Guide, API reference, extensions, community
  examples/                      # 23 example pages
.nojekyll                        # Serves Markdown files as static files on GitHub Pages
AGENTS.md                        # Instructions for coding agents working in this repo
```

## Publish with GitHub Pages

1. Create a public GitHub repository and push this directory to its `main` branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site.

GitHub Pages will serve the files at:

```text
https://<user-or-org>.github.io/<repo>/llms.txt
https://<user-or-org>.github.io/<repo>/prosemirror/llms.txt
https://<user-or-org>.github.io/<repo>/codemirror/llms.txt
https://<user-or-org>.github.io/<repo>/prosemirror/docs/guide.md
```

If the repository is named `<user-or-org>.github.io`, or a custom domain is configured, the index is available at the site root:

```text
https://<user-or-org>.github.io/llms.txt
https://docs.example.com/llms.txt
```

The `.nojekyll` file is required so that GitHub Pages serves `.md` files directly instead of processing them with Jekyll.

## Use with OpenCode

### Direct URL

Give OpenCode the published index URL:

```text
Fetch https://<user-or-org>.github.io/<repo>/llms.txt and use it to find
the ProseMirror or CodeMirror documentation needed for this task.
```

OpenCode's `webfetch` tool retrieves the URL as Markdown, and relative links in the index resolve against its published URL.

### Git reference

In a consuming project's `opencode.jsonc`, register this repository as a reference so OpenCode can read and search the files directly:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "references": {
    "pm-cm-docs": {
      "repository": "<user-or-org>/<repo>",
      "branch": "main",
      "description": "ProseMirror and CodeMirror documentation. Start with llms.txt and follow its links to the needed Markdown pages."
    }
  }
}
```

Then ask OpenCode to inspect the reference:

```text
Read llms.txt from the pm-cm-docs reference, then load only the pages relevant to this task.
```

### Other agents

In a consuming project's `AGENTS.md` (or equivalent rules file), add a pointer to the published index:

```md
## ProseMirror and CodeMirror documentation

For ProseMirror and CodeMirror questions, fetch:
https://<user-or-org>.github.io/<repo>/llms.txt

Use the index to choose the relevant Markdown page. Avoid loading
`llms-full.txt` unless a single-file corpus is explicitly needed.
```

## Notes

- GitHub Pages does not support custom HTTP `Link:` response headers. The bundle works through direct URLs and relative links; use Cloudflare Pages or Netlify if `rel="describedby"` response headers are required.
- For private documentation, use an authenticated host such as Cloudflare Pages with Access, or keep the repository private and consume it through an authenticated Git reference.
