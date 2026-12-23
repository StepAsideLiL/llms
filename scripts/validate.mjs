import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const errors = []
const stats = { collections: 0, pages: 0, skills: 0, localLinks: 0 }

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
for (const file of ['collections/llms.txt', 'index.html', '.nojekyll', 'README.md', 'AGENTS.md']) {
  if (!(await exists(path.join(root, file)))) addError(file, 'required file is missing')
}

// Validate the hub index inside collections/
await validateLlmsFile('collections/llms.txt')
const hubIndexText = await fs.readFile(path.join(root, 'collections/llms.txt'), 'utf8')

// Validate the landing page
const html = await fs.readFile(path.join(root, 'index.html'), 'utf8')
const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map(match => match[1])
await checkLinks('index.html', hrefs)
if (!hrefs.includes('collections/llms.txt')) addError('index.html', 'must link to collections/llms.txt')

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

  if (!hubIndexText.includes(`(${slug}/llms.txt)`)) {
    addError('collections/llms.txt', `does not link to ${slug}/llms.txt`)
  }
  if (!hubIndexText.includes(`(${slug}/llms-full.txt)`)) {
    addError('collections/llms.txt', `does not link to ${slug}/llms-full.txt`)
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

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match) return null
  const fields = {}
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
    if (field) fields[field[1]] = field[2].trim()
  }
  return fields
}

// Validate the OpenCode HTTP skills catalog
const skillsRoot = 'skills'
const catalogPath = `${skillsRoot}/index.json`
const catalogFile = path.join(root, catalogPath)
if (!(await exists(catalogFile))) {
  addError(catalogPath, 'required file is missing')
} else {
  let catalog = null
  try {
    catalog = JSON.parse(await fs.readFile(catalogFile, 'utf8'))
  } catch (error) {
    addError(catalogPath, `invalid JSON: ${error.message}`)
  }

  if (catalog) {
    if (!Array.isArray(catalog.skills)) {
      addError(catalogPath, 'must contain a skills array')
    } else {
      const listed = new Set()
      for (const [index, entry] of catalog.skills.entries()) {
        const label = `${catalogPath} skills[${index}]`
        if (!entry || typeof entry !== 'object') {
          addError(label, 'entry must be an object')
          continue
        }
        const name = entry.name
        if (typeof name !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
          addError(label, 'name must be lowercase kebab-case')
          continue
        }
        if (listed.has(name)) addError(label, `duplicate skill name "${name}"`)
        listed.add(name)
        if ((typeof entry.version !== 'string' && typeof entry.version !== 'number') || String(entry.version).trim() === '') {
          addError(label, 'must include a non-empty version; increment it when skill files change')
        }
        if (!Array.isArray(entry.files) || entry.files.length === 0) {
          addError(label, 'must include a non-empty files array')
          continue
        }

        const files = new Set()
        for (const rel of entry.files) {
          if (typeof rel !== 'string' || !rel || rel.includes('\\') || rel.startsWith('/') || /^[a-z][a-z0-9+.-]*:/i.test(rel)) {
            addError(label, `invalid file path ${JSON.stringify(rel)}`)
            continue
          }
          const normalized = path.posix.normalize(rel)
          if (normalized !== rel || normalized === '.' || normalized === '..' || normalized.startsWith('../')) {
            addError(label, `unsafe file path "${rel}"`)
            continue
          }
          files.add(rel)
          const skillFile = `${skillsRoot}/${name}/${rel}`
          if (!(await exists(path.join(root, skillFile)))) {
            addError(skillFile, `listed in ${catalogPath} but missing`)
          }
        }

        const entryFile = files.has('SKILL.md') ? 'SKILL.md' : files.has(`${name}.md`) ? `${name}.md` : null
        if (!entryFile) {
          addError(label, `must include SKILL.md or ${name}.md`)
        } else {
          const skillFile = `${skillsRoot}/${name}/${entryFile}`
          if (await exists(path.join(root, skillFile))) {
            const text = await fs.readFile(path.join(root, skillFile), 'utf8')
            const frontmatter = parseFrontmatter(text)
            if (!frontmatter) addError(skillFile, 'must start with YAML frontmatter')
            else {
              if (!frontmatter.name) addError(skillFile, 'frontmatter must include a name')
              if (!frontmatter.description) addError(skillFile, 'frontmatter must include a description')
            }
          }
        }
        stats.skills++
      }

      const skillDirs = await fs.readdir(path.join(root, skillsRoot), { withFileTypes: true })
      for (const entry of skillDirs) {
        if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules' && !listed.has(entry.name)) {
          addError(`${skillsRoot}/${entry.name}`, `directory is not listed in ${catalogPath}`)
        }
      }
    }
  }
}

if (errors.length) {
  console.error(`Validation failed with ${errors.length} error(s):`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log(`Validation passed: ${stats.collections} collections, ${stats.pages} pages, ${stats.skills} skills, ${stats.localLinks} local links checked.`)
