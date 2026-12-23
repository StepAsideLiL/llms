---
name: LLM Documentation Hub
description: Choose and fetch documentation from the LLM Documentation Hub's llms.txt collections. Use when working with ProseMirror, CodeMirror, or when unsure which documentation collection fits a task.
---

# LLM Documentation Hub

Use the published hub to find and fetch only the documentation pages relevant to the current task.

## Entry points

- Hub index: https://stepasidelil.github.io/llms/collections/llms.txt
- ProseMirror index: https://stepasidelil.github.io/llms/collections/prosemirror/llms.txt
- CodeMirror index: https://stepasidelil.github.io/llms/collections/codemirror/llms.txt

## Workflow

1. Fetch the hub index and choose the collection that matches the library or product in the task.
2. Fetch that collection's `llms.txt` index.
3. Fetch only the linked Markdown pages needed for the task.
4. Resolve relative links inside an index or page against the URL of the file that contains them.
5. Prefer per-page Markdown. Fetch a collection's `llms-full.txt` only when the client cannot follow links or explicitly needs a single-file corpus.
