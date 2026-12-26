/**
 * Server-side fetch and shaping for Komi Store. No user-supplied URL or query
 * reaches fetch(): the repo seeds and feeds are fixed constants.
 */
import { APPS, AWESOME, FEEDS, githubSearchQuery } from './curated.js'
import { parseFeed } from './rss.js'

const GITHUB_API = 'https://api.github.com/search/repositories'
const CATALOG_TIMEOUT_MS = 12_000
const FEED_TIMEOUT_MS = 10_000
const MAX_FEED_BYTES = 2 * 1024 * 1024
const MAX_ITEMS_PER_FEED = 6

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

function decorate(seeds, byRepo) {
  return seeds.map((seed) => {
    const repo = byRepo.get(seed.repo.toLowerCase())
    const updatedAt = typeof repo?.pushed_at === 'string'
      ? repo.pushed_at
      : typeof repo?.updated_at === 'string' ? repo.updated_at : null
    return {
      ...seed,
      github: `https://github.com/${seed.repo}`,
      stars: typeof repo?.stargazers_count === 'number' ? repo.stargazers_count : null,
      language: typeof repo?.language === 'string' ? repo.language : null,
      updatedAt,
    }
  })
}

/**
 * Fetch GitHub stats for every curated repo in one search request.
 * A GitHub failure still yields the curated entries, marked live: false.
 */
export async function buildCatalog() {
  let items = []
  let live = false
  let reason = null
  try {
    const url = new URL(GITHUB_API)
    url.searchParams.set('q', githubSearchQuery())
    url.searchParams.set('per_page', '100')
    const response = await fetchWithTimeout(url, {
      headers: {
        accept: 'application/vnd.github+json',
        'user-agent': 'dsh-komi-store',
        'x-github-api-version': '2022-11-28',
      },
    }, CATALOG_TIMEOUT_MS)
    if (!response.ok) throw new Error(`GitHub API returned HTTP ${response.status}`)
    const payload = await response.json()
    if (!payload || !Array.isArray(payload.items)) throw new Error('GitHub API returned an unexpected payload')
    items = payload.items
    live = true
  } catch (error) {
    reason = errorMessage(error)
  }
  const byRepo = new Map()
  for (const item of items) {
    if (item && typeof item.full_name === 'string') byRepo.set(item.full_name.toLowerCase(), item)
  }
  return {
    apps: decorate(APPS, byRepo),
    awesome: decorate(AWESOME, byRepo),
    live,
    fetchedAt: new Date().toISOString(),
    ...(reason === null ? {} : { reason }),
  }
}

async function fetchOneFeed(feed) {
  try {
    const response = await fetchWithTimeout(feed.url, {
      headers: {
        accept: 'application/atom+xml, application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.1',
        'user-agent': 'dsh-komi-store',
        'accept-language': 'en',
      },
    }, FEED_TIMEOUT_MS)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const length = Number(response.headers.get('content-length'))
    if (Number.isFinite(length) && length > MAX_FEED_BYTES) throw new Error('feed is too large')
    const text = await response.text()
    if (text.length > MAX_FEED_BYTES) throw new Error('feed is too large')
    const items = parseFeed(text, feed).slice(0, MAX_ITEMS_PER_FEED)
    return { feed, items, error: null }
  } catch (error) {
    return { feed, items: [], error: errorMessage(error) }
  }
}

/**
 * Fetch every configured RSS/Atom feed in parallel. Partial failures are
 * reported per feed while successful items remain usable.
 */
export async function fetchFeeds() {
  const results = await Promise.all(FEEDS.map(fetchOneFeed))
  const items = results.flatMap(result => result.items)
  items.sort((a, b) => {
    const aTime = a.publishedAt === null ? 0 : Date.parse(a.publishedAt)
    const bTime = b.publishedAt === null ? 0 : Date.parse(b.publishedAt)
    return bTime - aTime
  })
  const errors = results
    .filter(result => result.error !== null)
    .map(result => ({ feed: result.feed.id, title: result.feed.title, error: result.error }))
  return {
    feeds: results.map(result => ({
      id: result.feed.id,
      title: result.feed.title,
      kind: result.feed.kind,
      site: result.feed.site,
      ok: result.error === null,
    })),
    items,
    errors,
    live: results.some(result => result.error === null),
    fetchedAt: new Date().toISOString(),
  }
}
