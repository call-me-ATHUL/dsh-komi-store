/**
 * Host half of the Komi Store bundle: two same-origin JSON routes on the Web
 * server, behind the connection trust fence. The browser half owns all
 * rendering; this half keeps network access, caching, and feed parsing on the
 * Host so feeds do not depend on browser CORS.
 */
import { buildCatalog, fetchFeeds } from './service.js'

export const name = 'komi-store'
export const inject = ['webServer', 'connection']

const PREFIX = '/komi-store'
const CATALOG_TTL_MS = 10 * 60 * 1000
const FEEDS_TTL_MS = 5 * 60 * 1000
const FAILURE_TTL_MS = 60 * 1000

function sendJson(response, status, payload) {
  response.statusCode = status
  response.setHeader('content-type', 'application/json; charset=utf-8')
  response.setHeader('cache-control', 'no-store')
  response.end(JSON.stringify(payload))
}

function readCache(cache, force, ttlFor) {
  const fresh = cache.value !== undefined && cache.expiresAt > Date.now()
  if (!force && fresh) return Promise.resolve(cache.value)
  if (cache.pending !== undefined) return cache.pending
  const pending = cache.load().then((value) => {
    cache.value = value
    cache.expiresAt = Date.now() + ttlFor(value)
    return value
  }).finally(() => {
    if (cache.pending === pending) cache.pending = undefined
  })
  cache.pending = pending
  return pending
}

export function apply(ctx) {
  const catalog = {
    value: undefined,
    expiresAt: 0,
    pending: undefined,
    load: buildCatalog,
  }
  const feeds = {
    value: undefined,
    expiresAt: 0,
    pending: undefined,
    load: fetchFeeds,
  }

  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: PREFIX,
    handler: async (request, response) => {
      const rejection = ctx.connection.requestRejection(request)
      if (rejection !== undefined) {
        response.statusCode = rejection
        response.end()
        return
      }
      if (request.method !== 'GET') {
        response.statusCode = 405
        response.setHeader('allow', 'GET')
        response.end()
        return
      }
      const url = new URL(String(request.url), 'http://localhost')
      const route = url.pathname.startsWith(`${PREFIX}/`) ? url.pathname.slice(PREFIX.length + 1) : ''
      if (route !== 'catalog' && route !== 'feeds') {
        sendJson(response, 404, { ok: false, error: 'not-found' })
        return
      }
      const force = url.searchParams.has('refresh')
      try {
        const value = route === 'catalog'
          ? await readCache(catalog, force, value => (value.live ? CATALOG_TTL_MS : FAILURE_TTL_MS))
          : await readCache(feeds, force, value => (value.live ? FEEDS_TTL_MS : FAILURE_TTL_MS))
        sendJson(response, 200, value)
      } catch {
        sendJson(response, 500, { ok: false, error: 'internal' })
      }
    },
  }), 'komi-store: host routes')
}
