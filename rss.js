/**
 * Dependency-free RSS 2.0 / Atom parsing for the fixed Komi Store feed list.
 * Everything returned here is plain text and http(s)-only URLs; the browser
 * renders it as React text nodes, never as markup.
 */

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  rsquo: '’',
  lsquo: '‘',
  ldquo: '“',
  rdquo: '”',
}

function codePoint(value) {
  const number = Number.parseInt(value, 10)
  if (!Number.isFinite(number) || number < 0 || number > 0x10ffff) return ''
  try {
    return String.fromCodePoint(number)
  } catch {
    return ''
  }
}

function decodeEntities(value) {
  return String(value)
    .replace(/&#x([0-9a-f]+);/gi, (_match, hex) => codePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_match, decimal) => codePoint(decimal))
    .replace(/&([a-z][a-z0-9]+);/gi, (match, name) => NAMED_ENTITIES[name.toLowerCase()] ?? match)
}

/** Plain text from a feed field: CDATA wrappers, entities and markup removed. */
export function cleanText(value) {
  return decodeEntities(String(value))
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(p|div|li|ul|ol|h[1-6]|tr|table|blockquote|pre|figure|figcaption)\b[^>]*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/\bhttps?:\/\/[^\s<>"']+/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim()
}

function xmlValue(block, names) {
  for (const name of names) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const match = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i').exec(block)
    if (match !== null) return cleanText(match[1])
  }
  return ''
}

function attribute(tag, name) {
  const match = new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i').exec(tag)
  return match === null ? '' : decodeEntities(match[1])
}

function atomLink(block) {
  const tags = block.match(/<link\b[^>]*>/gi) ?? []
  let fallback = ''
  for (const tag of tags) {
    const href = attribute(tag, 'href').trim()
    if (href === '') continue
    const rel = attribute(tag, 'rel').trim().toLowerCase()
    if (rel === '' || rel === 'alternate') return href
    if (fallback === '') fallback = href
  }
  return fallback
}

/** http(s) URL only; resolves relative links against the feed's site. */
export function safeHttpUrl(value, base) {
  const text = String(value ?? '').trim()
  if (text === '') return ''
  try {
    const url = base === undefined ? new URL(text) : new URL(text, base)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : ''
  } catch {
    return ''
  }
}

function excerpt(value, limit = 260) {
  const text = cleanText(value)
  if (text.length <= limit) return text
  const cut = text.slice(0, limit)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}

/**
 * Parse an RSS 2.0 or Atom document into normalized items.
 * @param xml - feed response text.
 * @param feed - fixed feed descriptor ({ id, title, site }).
 * @returns normalized items, newest first.
 */
export function parseFeed(xml, feed) {
  if (typeof xml !== 'string' || xml.trim() === '') return []
  const source = xml.replace(/^\uFEFF/, '')
  const rssBlocks = [...source.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(match => match[1])
  const atomBlocks = [...source.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)].map(match => match[1])
  const isAtom = rssBlocks.length === 0
  const blocks = isAtom ? atomBlocks : rssBlocks
  const site = safeHttpUrl(feed.site)
  const items = []
  blocks.forEach((block, index) => {
    const rawLink = isAtom
      ? atomLink(block)
      : xmlValue(block, ['link', 'guid'])
    const link = safeHttpUrl(rawLink, site || undefined) || site
    if (link === '') return
    const rawTitle = xmlValue(block, ['title'])
    const rawDate = xmlValue(block, isAtom
      ? ['published', 'updated', 'dc:date']
      : ['pubDate', 'dc:date', 'published', 'updated'])
    const date = new Date(rawDate)
    const publishedAt = Number.isNaN(date.getTime()) ? null : date.toISOString()
    const guid = xmlValue(block, ['guid', 'id']) || link || `${feed.id}-${index}`
    const summarySource = xmlValue(block, ['description', 'summary', 'content:encoded', 'content'])
    items.push({
      id: `${feed.id}:${guid}`,
      title: rawTitle,
      link,
      summary: excerpt(summarySource),
      publishedAt,
      source: feed.id,
      sourceTitle: feed.title,
    })
  })
  return items.sort((a, b) => {
    const aTime = a.publishedAt === null ? 0 : Date.parse(a.publishedAt)
    const bTime = b.publishedAt === null ? 0 : Date.parse(b.publishedAt)
    return bTime - aTime
  })
}
