import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const errors = []
const stats = { collections: 0, pages: 0, localLinks: 0 }

const addError = (file, message) => errors.push(`${file}: ${message}`)
const exists = async file => {
  try { await fs.access(file); return true } catch { return false }
}

function markdownLinkTargets(text) {
  const targets = []
  const re = /\]\(([^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'))?\)/g
  let match
  while ((match = re.exec(text))) {
    let target = match[1].trim()
    if (target.startsWith('<') && target.endsWith('>')) target = target.slice(1, -1)
    targets.push(target)
  }
  return targets
}

function normalizeLocalTarget(target) {
  if (!target) return null
  if (target.startsWith('#') || target.startsWith('/')) return null
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) return null
  const withoutSuffix = target.split('#')[0].split('?')[0]
  if (!withoutSuffix) return null
  return decodeURIComponent(withoutSuffix)
}

async function checkLinks(file, targets) {
  for (const target of targets) {
    if (target.startsWith('/')) {
      addError(file, `root-relative link "${target}" is not portable under a GitHub Pages project path; use a relative link`)
      continue
    }
    const local = normalizeLocalTarget(target)
    if (!local) continue
    stats.localLinks++
    const resolved = path.resolve(path.dirname(path.join(root, file)), local)
    if (!(await exists(resolved))) addError(file, `broken local link "${target}"`)
  }
}

async function validateLlmsFile(file) {
  const text = await fs.readFile(path.join(root, file), 'utf8')
  const lines = text.split(/\r?\n/)
  if (!lines[0]?.startsWith('# ')) addError(file, 'must start with an H1 title')
  if (lines.slice(1).some(line => /^# /.test(line))) addError(file, 'must contain only one H1')
  const firstH2 = lines.findIndex(line => /^## /.test(line))
  if (firstH2 === -1) addError(file, 'must contain at least one H2 section')
  const beforeFirstH2 = firstH2 === -1 ? lines : lines.slice(0, firstH2)
  if (!beforeFirstH2.some(line => line.startsWith('> '))) {
    addError(file, 'must contain a blockquote summary before the first H2')
  }
  await checkLinks(file, markdownLinkTargets(text))
  return { text, lines, firstH2 }
}

async function walk(dir) {
  const out = []
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...await walk(full))
    else out.push(full)
  }
  return out
}

// Required repository files
for (const file of ['llms.txt', 'llms-full.txt', 'index.html', '.nojekyll', 'README.md', 'AGENTS.md']) {
  if (!(await exists(path.join(root, file)))) addError(file, 'required file is missing')
}

// Validate the root hub index
await validateLlmsFile('llms.txt')
const rootIndexText = await fs.readFile(path.join(root, 'llms.txt'), 'utf8')
const hubFullText = await fs.readFile(path.join(root, 'llms-full.txt'), 'utf8')
if (!hubFullText.startsWith('# ')) addError('llms-full.txt', 'must start with an H1 title')

// Validate the landing page
const html = await fs.readFile(path.join(root, 'index.html'), 'utf8')
const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map(match => match[1])
await checkLinks('index.html', hrefs)
for (const required of ['llms.txt', 'llms-full.txt']) {
  if (!hrefs.includes(required)) addError('index.html', `must link to ${required}`)
}

// Validate every collection
const collectionEntries = await fs.readdir(path.join(root, 'collections'), { withFileTypes: true })
const slugs = collectionEntries
  .filter(entry => entry.isDirectory() && !entry.name.startsWith('.') && !entry.name.startsWith('_'))
  .map(entry => entry.name)
  .sort()

if (!slugs.length) addError('collections', 'no collections found')

for (const slug of slugs) {
  stats.collections++
  const collectionRoot = `collections/${slug}`
  const indexPath = `${collectionRoot}/llms.txt`
  const fullPath = `${collectionRoot}/llms-full.txt`

  if (!(await exists(path.join(root, indexPath)))) {
    addError(collectionRoot, 'missing llms.txt')
    continue
  }
  if (!(await exists(path.join(root, fullPath)))) {
    addError(collectionRoot, 'missing llms-full.txt')
  }

  const { text: indexText } = await validateLlmsFile(indexPath)
  const indexTargets = markdownLinkTargets(indexText)
    .map(normalizeLocalTarget)
    .filter(Boolean)
    .map(target => path.posix.normalize(target))
  if (!indexTargets.includes('llms-full.txt')) addError(indexPath, 'must link to llms-full.txt')

  if (!rootIndexText.includes(`(collections/${slug}/llms.txt)`)) {
    addError('llms.txt', `does not link to ${indexPath}`)
  }
  if (!rootIndexText.includes(`(collections/${slug}/llms-full.txt)`)) {
    addError('llms.txt', `does not link to ${fullPath}`)
  }
  if (!html.includes(`collections/${slug}/llms.txt`)) {
    addError('index.html', `does not link to ${indexPath}`)
  }

  const files = await walk(path.join(root, collectionRoot))
  const pageFiles = files
    .map(file => path.relative(path.join(root, collectionRoot), file).split(path.sep).join('/'))
    .filter(rel => rel.endsWith('.md') && rel !== 'llms.txt' && rel !== 'llms-full.txt')
    .sort()
  if (!pageFiles.length) addError(collectionRoot, 'contains no page Markdown files')
  stats.pages += pageFiles.length

  for (const rel of pageFiles) {
    if (!indexTargets.includes(path.posix.normalize(rel))) {
      addError(indexPath, `does not link to page ${rel}`)
    }
    const pageText = await fs.readFile(path.join(root, collectionRoot, rel), 'utf8')
    if (!pageText.startsWith('# ')) addError(`${collectionRoot}/${rel}`, 'page must start with an H1 title')
    if (!/^Source: /m.test(pageText)) addError(`${collectionRoot}/${rel}`, 'page must contain a Source: line')
  }

  if (await exists(path.join(root, fullPath))) {
    const fullText = await fs.readFile(path.join(root, fullPath), 'utf8')
    if (!fullText.startsWith('# ')) addError(fullPath, 'must start with an H1 title')
    const sourceCount = (fullText.match(/^Source: /gm) || []).length
    if (sourceCount !== pageFiles.length) {
      addError(fullPath, `contains ${sourceCount} page sources but the collection has ${pageFiles.length} page files`)
    }
  }
}

if (errors.length) {
  console.error(`Validation failed with ${errors.length} error(s):`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log(`Validation passed: ${stats.collections} collections, ${stats.pages} pages, ${stats.localLinks} local links checked.`)
