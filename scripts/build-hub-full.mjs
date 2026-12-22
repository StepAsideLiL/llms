import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const collectionsDir = path.join(root, 'collections')
const rootIndexText = await fs.readFile(path.join(root, 'llms.txt'), 'utf8')

// Preserve the order in which collections are listed in the root llms.txt.
const orderedSlugs = []
for (const match of rootIndexText.matchAll(/\(collections\/([^/)]+)\/llms\.txt\)/g)) {
  if (!orderedSlugs.includes(match[1])) orderedSlugs.push(match[1])
}

const entries = await fs.readdir(collectionsDir, { withFileTypes: true })
const actualSlugs = entries
  .filter(entry => entry.isDirectory() && !entry.name.startsWith('.') && !entry.name.startsWith('_'))
  .map(entry => entry.name)

const slugs = [
  ...orderedSlugs.filter(slug => actualSlugs.includes(slug)),
  ...actualSlugs.filter(slug => !orderedSlugs.includes(slug)).sort()
]

if (!slugs.length) throw new Error('No collections found under collections/')

const collections = []
for (const slug of slugs) {
  const indexText = await fs.readFile(path.join(collectionsDir, slug, 'llms.txt'), 'utf8')
  const fullText = await fs.readFile(path.join(collectionsDir, slug, 'llms-full.txt'), 'utf8')
  const titleMatch = indexText.match(/^# (.+)$/m)
  if (!titleMatch) throw new Error(`Missing H1 in collections/${slug}/llms.txt`)
  const parts = fullText.split('\n\n---\n\n')
  if (parts.length < 2) throw new Error(`No page sections found in collections/${slug}/llms-full.txt`)
  const pages = parts.slice(1).map(section => section.trim()).filter(Boolean)
  if (pages.some(page => !page.startsWith('# '))) {
    throw new Error(`Unexpected non-page section in collections/${slug}/llms-full.txt`)
  }
  collections.push({ slug, title: titleMatch[1].trim(), pages })
}

const totalPages = collections.reduce((total, collection) => total + collection.pages.length, 0)
const contents = collections.map(collection =>
  `- **${collection.title}** — ${collection.pages.length} pages: [collection index](collections/${collection.slug}/llms.txt), [full text](collections/${collection.slug}/llms-full.txt)`
).join('\n')

const header = `# LLM Documentation Hub: Full Text Archive

> Complete full-text archive of every documentation collection in this hub.

This file combines all pages from ${collections.length} documentation collections (${totalPages} pages) into one Markdown document. Each page begins with its title and source URL. Prefer the per-collection \`llms.txt\` indexes and individual Markdown pages; use this archive only when a client needs the entire hub in one fetch.

## Contents

${contents}
`

const archive = `${header}\n---\n\n${collections.flatMap(collection => collection.pages).join('\n\n---\n\n')}\n`
await fs.writeFile(path.join(root, 'llms-full.txt'), archive, 'utf8')
console.log(`Wrote llms-full.txt: ${collections.length} collections, ${totalPages} pages, ${archive.length} characters`)
