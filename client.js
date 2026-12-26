/**
 * Client half of the Komi Store bundle.
 *
 * Registers one Web sidebar entry and its root-scoped main page. The page has
 * three tabs (~ Apps ~, ~ Awesome repos ~, ~ RSS ~), each backed by a
 * same-origin Host route. It renders only React text nodes from network data;
 * feed HTML arrives stripped to plain text on the Host.
 */
window.__ModuleLoader__.load({
  id: '@local/komi-store',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState } = React

    const NS = 'komiStore'
    const PANEL_ID = 'komi-store'

    const DICT = {
      nav: 'Komi Store',
      title: 'Komi Store',
      subtitle: 'Open-source apps, awesome lists, and release feeds from GitHub and RSS.',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      tabsLabel: 'Komi Store sections',
      tabApps: 'Apps',
      tabAwesome: 'Awesome repos',
      tabRss: 'RSS',
      appsSearch: 'Search apps…',
      awesomeSearch: 'Search awesome lists…',
      rssSearch: 'Search posts and releases…',
      searchLabel: 'Search the current section',
      catAll: 'All',
      filterCategory: 'Filter by category',
      filterSource: 'Filter by feed',
      allFeeds: 'All feeds',
      appCatSystem: 'System',
      appCatDev: 'Developer tools',
      appCatMedia: 'Media',
      appCatNetwork: 'Network',
      appCatSecurity: 'Security',
      appCatProductivity: 'Productivity',
      appCatDesign: 'Design',
      awesomeCatLists: 'Link lists',
      awesomeCatSelfhosted: 'Self-hosted',
      awesomeCatDev: 'Development',
      awesomeCatPlatforms: 'Platforms',
      awesomeCatApps: 'Open-source apps',
      awesomeCatAi: 'AI and machine learning',
      appsNotice: 'Discovery only. This page links to project pages on GitHub and source articles. It does not install or update apps.',
      awesomeNotice: 'These are curated link lists. Each card opens its GitHub repository.',
      rssNotice: 'Headlines from selected RSS and Atom feeds. Each item opens its original source.',
      loadingApps: 'Loading catalog…',
      loadingFeeds: 'Loading feeds…',
      retry: 'Retry',
      clearFilters: 'Clear filters',
      noResults: 'No matches',
      noResultsHint: 'Try a different search or filter.',
      catalogFailed: 'Could not load the catalog.',
      githubUnavailable: 'Live GitHub stats are unavailable right now, so the curated entries are shown without them.',
      refreshFailed: 'Could not refresh. Showing the last results.',
      feedsFailed: 'Could not load any feed right now.',
      feedsPartial: 'Some feeds could not be loaded.',
      feedsUnavailable: 'Could not load these feeds: {names}.',
      emptyApps: 'No apps to show.',
      emptyAwesome: 'No awesome lists to show.',
      emptyFeeds: 'No feed items yet.',
      appsResultCount: '{shown} of {total} apps',
      awesomeResultCount: '{shown} of {total} awesome lists',
      feedsResultCount: '{shown} of {total} feed items',
      updated: 'Updated {date}',
      stars: '{count} stars',
      openGitHub: 'Open on GitHub',
      untitled: 'Untitled',
    }

    const CSS = `
.komi-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-size: 14px;
  line-height: 1.6;
}
.komi-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
}
.komi-content {
  max-width: 960px;
  margin: 0 auto;
  padding: 0 clamp(24px, 4vw, 48px) 48px;
}
.komi-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-top: 28px;
  margin-bottom: 20px;
}
[data-platform='darwin'] .komi-heading {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.komi-heading-copy {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
}
.komi-logo {
  flex: none;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
}
.komi-title {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 500;
}
.komi-subtitle {
  max-width: 620px;
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.komi-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
}
.komi-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 16px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.komi-btn:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.komi-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
.komi-tabs {
  display: flex;
  width: fit-content;
  max-width: 100%;
  gap: 4px;
  margin-bottom: 16px;
  padding: 4px;
  overflow-x: auto;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  scrollbar-width: none;
}
.komi-tabs::-webkit-scrollbar { display: none; }
.komi-tab {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.komi-tab:hover {
  color: var(--dsw-alias-label-primary);
}
.komi-tab[aria-selected='true'] {
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  font-weight: 500;
}
.komi-tab-count {
  min-width: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 400;
  line-height: 18px;
  text-align: center;
}
.komi-tab[aria-selected='true'] .komi-tab-count {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.komi-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}
.komi-search {
  position: relative;
  flex: 1 1 260px;
  min-width: 200px;
}
.komi-search > svg {
  position: absolute;
  top: 50%;
  left: 11px;
  transform: translateY(-50%);
  color: var(--dsw-alias-label-secondary);
  pointer-events: none;
}
.komi-search input {
  box-sizing: border-box;
  width: 100%;
  height: 36px;
  padding: 0 12px 0 34px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
}
.komi-search input::placeholder {
  color: var(--dsw-alias-label-secondary);
}
.komi-search input:focus {
  outline: none;
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent);
}
.komi-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.komi-chip {
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 20px;
  cursor: pointer;
}
.komi-chip:hover {
  color: var(--dsw-alias-label-primary);
}
.komi-chip[aria-pressed='true'] {
  border-color: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
}
.komi-note {
  margin: 0 0 12px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.komi-note-warn {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1));
}
.komi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
}
.komi-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding: 14px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
  color: inherit;
  text-decoration: none;
  cursor: pointer;
}
.komi-card:hover {
  border-color: var(--dsw-alias-border-l2);
}
.komi-card-top {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.komi-avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
  font-size: 13px;
  font-weight: 600;
}
.komi-card-head {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.komi-card-name {
  margin: 0;
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.komi-repo {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.komi-desc {
  flex: 1 1 auto;
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.komi-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 20px;
}
.komi-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.komi-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 18px;
}
.komi-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.komi-updated {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.komi-open {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 3px;
  color: var(--dsw-alias-brand-primary);
  font-size: 12px;
  line-height: 18px;
}
.komi-feed-list {
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
}
.komi-feed-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  color: inherit;
  text-decoration: none;
  cursor: pointer;
}
.komi-feed-item:last-child { border-bottom: 0; }
.komi-feed-item:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
}
.komi-feed-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.komi-feed-summary {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.komi-feed-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.komi-source {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.komi-source-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-brand-primary);
}
.komi-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 56px 16px;
  color: var(--dsw-alias-label-secondary);
  text-align: center;
}
.komi-state-title {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 20px;
}
.komi-state-hint {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.komi-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.komi-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: komi-spin 0.8s linear infinite;
}
.komi-spin {
  animation: komi-spin 0.8s linear infinite;
}
@keyframes komi-spin {
  to { transform: rotate(360deg); }
}
.komi-chip:focus-visible,
.komi-tab:focus-visible,
.komi-btn:focus-visible,
.komi-card:focus-visible,
.komi-feed-item:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .komi-spinner, .komi-spin { animation: none; }
}
@media (max-width: 767px) {
  .komi-content { padding-inline: 20px; }
  .komi-heading { padding-top: 20px; }
}
@media (max-width: 767px), (pointer: coarse) {
  .komi-btn { height: 40px; }
  .komi-tab { min-height: 40px; padding-block: 10px; }
  .komi-chip { height: 40px; padding-inline: 14px; border-radius: 20px; }
  .komi-search input { height: 44px; }
}
`

    function StoreIcon({ size = 18 } = {}) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 20 20',
        fill: 'none',
        'aria-hidden': 'true',
      },
        h('path', {
          d: 'M2.5 3.5h15l1.5 3.9a2.2 2.2 0 0 1-4.1 1.2 2.2 2.2 0 0 1-3.8 0 2.2 2.2 0 0 1-3.8 0 2.2 2.2 0 0 1-4.1-1.2L2.5 3.5Z',
          fill: 'currentColor',
        }),
        h('path', {
          d: 'M4 9v5.5A1.5 1.5 0 0 0 5.5 16h9a1.5 1.5 0 0 0 1.5-1.5V9',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M8 16.5v-4h4v4',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinejoin: 'round',
        }),
      )
    }

    function SearchIcon({ size = 14 } = {}) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': 'true',
      },
        h('circle', { cx: 7, cy: 7, r: 4.5, stroke: 'currentColor', strokeWidth: 1.4 }),
        h('path', { d: 'M10.4 10.4 13.5 13.5', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
      )
    }

    function RefreshIcon({ size = 14 } = {}) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': 'true',
      },
        h('path', {
          d: 'M13 8a5 5 0 1 1-1.5-3.5M13 2.5V5h-2.5',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    function ArrowUpRightIcon({ size = 12 } = {}) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': 'true',
      },
        h('path', {
          d: 'M5 11 11 5M6 5h5v5',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    function StarIcon({ size = 11 } = {}) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        'aria-hidden': 'true',
      }, h('path', {
        d: 'm8 1.5 1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.3l-3.8 2 .7-4.3-3.1-3 4.3-.6L8 1.5Z',
        fill: 'currentColor',
      }))
    }

    function apiUrl(path) {
      const relative = path.replace(/^\/+/, '')
      if (typeof document === 'undefined') return `/${relative}`
      return new URL(relative, document.baseURI).toString()
    }

    function safeHref(value) {
      if (typeof value !== 'string' || value === '') return null
      try {
        const url = new URL(value)
        return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
      } catch {
        return null
      }
    }

    function formatCompact(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return ''
      try {
        return new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(value)
      } catch {
        return String(value)
      }
    }

    function formatDate(value) {
      if (typeof value !== 'string' || value === '') return ''
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      try {
        return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
      } catch {
        return date.toISOString().slice(0, 10)
      }
    }

    const CATEGORY_KEYS = {
      app: {
        system: 'appCatSystem',
        dev: 'appCatDev',
        media: 'appCatMedia',
        network: 'appCatNetwork',
        security: 'appCatSecurity',
        productivity: 'appCatProductivity',
        design: 'appCatDesign',
      },
      awesome: {
        lists: 'awesomeCatLists',
        selfhosted: 'awesomeCatSelfhosted',
        dev: 'awesomeCatDev',
        platforms: 'awesomeCatPlatforms',
        apps: 'awesomeCatApps',
        ai: 'awesomeCatAi',
      },
    }

    function categoryLabel(kind, id, t) {
      const key = CATEGORY_KEYS[kind] && CATEGORY_KEYS[kind][id]
      return key === undefined ? id : t(key)
    }

    function SearchBox({ value, onChange, placeholder, label }) {
      return h('div', { className: 'komi-search' },
        h(SearchIcon, { size: 14 }),
        h('input', {
          type: 'search',
          value,
          placeholder,
          'aria-label': label,
          onChange: event => onChange(event.target.value),
        }))
    }

    function Chips({ label, options, value, onSelect }) {
      return h('div', {
        className: 'komi-chips',
        role: 'group',
        'aria-label': label,
      }, options.map(option => h('button', {
        key: option.id,
        type: 'button',
        className: 'komi-chip',
        'aria-pressed': option.id === value,
        onClick: () => onSelect(option.id),
      }, option.label)))
    }

    function LoadingState({ label }) {
      return h('div', { className: 'komi-state', role: 'status' },
        h('span', { className: 'komi-spinner', 'aria-hidden': 'true' }),
        h('p', { className: 'komi-state-title' }, label))
    }

    function ErrorState({ message, retryLabel, onRetry }) {
      return h('div', { className: 'komi-state', role: 'alert' },
        h('p', { className: 'komi-state-title' }, message),
        h('button', { type: 'button', className: 'komi-btn', onClick: onRetry }, retryLabel))
    }

    function EmptyState({ title, hint, actionLabel, onAction }) {
      return h('div', { className: 'komi-state' },
        h('p', { className: 'komi-state-title' }, title),
        hint ? h('p', { className: 'komi-state-hint' }, hint) : null,
        actionLabel && onAction
          ? h('button', { type: 'button', className: 'komi-btn', onClick: onAction }, actionLabel)
          : null)
    }

    function RepoCard({ item, kind, t }) {
      const href = safeHref(item.github)
      if (href === null) return null
      const title = item.name || item.repo || t('untitled')
      const initial = title.trim().charAt(0).toUpperCase() || '?'
      const updated = formatDate(item.updatedAt)
      return h('a', {
        className: 'komi-card',
        href,
        target: '_blank',
        rel: 'noopener noreferrer',
      },
        h('div', { className: 'komi-card-top' },
          h('span', { className: 'komi-avatar', 'aria-hidden': 'true' }, initial),
          h('div', { className: 'komi-card-head' },
            h('h3', { className: 'komi-card-name' }, title),
            h('span', { className: 'komi-repo' }, item.repo || ''))),
        h('p', { className: 'komi-desc' }, item.blurb || ''),
        h('div', { className: 'komi-meta' },
          item.category ? h('span', { className: 'komi-badge' }, categoryLabel(kind, item.category, t)) : null,
          item.language ? h('span', { className: 'komi-meta-item' }, item.language) : null,
          typeof item.stars === 'number'
            ? h('span', {
              className: 'komi-meta-item',
              title: t('stars', { count: String(item.stars) }),
            }, h(StarIcon, { size: 11 }), formatCompact(item.stars))
            : null),
        h('div', { className: 'komi-card-foot' },
          h('span', { className: 'komi-updated' }, updated ? t('updated', { date: updated }) : ''),
          h('span', { className: 'komi-open' }, t('openGitHub'), h(ArrowUpRightIcon, { size: 12 }))),
      )
    }

    function FeedRow({ item, t }) {
      const href = safeHref(item.link)
      if (href === null) return null
      return h('a', {
        className: 'komi-feed-item',
        href,
        target: '_blank',
        rel: 'noopener noreferrer',
      },
        h('h3', { className: 'komi-feed-title' }, item.title || t('untitled')),
        item.summary ? h('p', { className: 'komi-feed-summary' }, item.summary) : null,
        h('div', { className: 'komi-feed-meta' },
          h('span', { className: 'komi-source' },
            h('span', { className: 'komi-source-dot', 'aria-hidden': 'true' }),
            item.sourceTitle || t('tabRss')),
          item.publishedAt ? h('span', null, formatDate(item.publishedAt)) : null),
      )
    }

    function matches(query, values) {
      if (query === '') return true
      return values.some(value => typeof value === 'string' && value.toLowerCase().includes(query))
    }

    const TAB_IDS = ['apps', 'awesome', 'rss']

    function KomiStorePage(props) {
      const t = props.t
      const [tab, setTab] = useState('apps')
      const [query, setQuery] = useState('')
      const [category, setCategory] = useState('all')
      const [source, setSource] = useState('all')
      const [catalog, setCatalog] = useState({ status: 'idle', data: null, refreshing: false, error: false })
      const [feeds, setFeeds] = useState({ status: 'idle', data: null, refreshing: false, error: false })
      const alive = useRef(true)

      async function loadCatalog(force) {
        setCatalog(prev => ({
          ...prev,
          status: prev.data === null ? 'loading' : 'ready',
          refreshing: true,
          error: false,
        }))
        try {
          const response = await fetch(apiUrl(`komi-store/catalog${force ? '?refresh=1' : ''}`), {
            headers: { accept: 'application/json' },
          })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const payload = await response.json()
          if (!alive.current) return
          setCatalog({ status: 'ready', data: payload, refreshing: false, error: false })
        } catch {
          if (!alive.current) return
          setCatalog(prev => ({
            ...prev,
            status: prev.data === null ? 'error' : 'ready',
            refreshing: false,
            error: true,
          }))
        }
      }

      async function loadFeeds(force) {
        setFeeds(prev => ({
          ...prev,
          status: prev.data === null ? 'loading' : 'ready',
          refreshing: true,
          error: false,
        }))
        try {
          const response = await fetch(apiUrl(`komi-store/feeds${force ? '?refresh=1' : ''}`), {
            headers: { accept: 'application/json' },
          })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const payload = await response.json()
          if (!alive.current) return
          setFeeds(prev => {
            const previous = prev.data
            const keepPrevious = previous !== null
              && payload && payload.live === false
              && Array.isArray(previous.items) && previous.items.length > 0
            if (keepPrevious) {
              return {
                status: 'ready',
                data: {
                  ...previous,
                  errors: Array.isArray(payload.errors) ? payload.errors : previous.errors,
                  refreshFailed: true,
                },
                refreshing: false,
                error: true,
              }
            }
            return { status: 'ready', data: payload, refreshing: false, error: false }
          })
        } catch {
          if (!alive.current) return
          setFeeds(prev => ({
            ...prev,
            status: prev.data === null ? 'error' : 'ready',
            refreshing: false,
            error: true,
          }))
        }
      }

      useEffect(() => {
        alive.current = true
        loadCatalog(false)
        return () => { alive.current = false }
      }, [])

      useEffect(() => {
        if (tab === 'rss' && feeds.status === 'idle') loadFeeds(false)
      }, [tab, feeds.status])

      const apps = Array.isArray(catalog.data?.apps) ? catalog.data.apps : []
      const awesome = Array.isArray(catalog.data?.awesome) ? catalog.data.awesome : []
      const appCategories = [...new Set(apps.map(app => app.category).filter(Boolean))]
      const awesomeCategories = [...new Set(awesome.map(entry => entry.category).filter(Boolean))]
      const catalogError = catalog.status === 'error' && catalog.data === null
      const catalogLoading = catalog.data === null && (catalog.status === 'idle' || catalog.status === 'loading')
      const feedsAllFailed = feeds.data !== null && feeds.data.live === false
      const feedsError = (feeds.status === 'error' && feeds.data === null)
      const feedsLoading = feeds.data === null && (feeds.status === 'idle' || feeds.status === 'loading')
      const queryLower = query.trim().toLowerCase()
      const effectiveCategory = category === 'all' || !appCategories.includes(category) ? 'all' : category
      const effectiveAwesomeCategory = category === 'all' || !awesomeCategories.includes(category) ? 'all' : category
      const feedItems = Array.isArray(feeds.data?.items) ? feeds.data.items.filter(item => safeHref(item.link) !== null) : []
      const feedSources = Array.isArray(feeds.data?.feeds) ? feeds.data.feeds.filter(feed => feed.ok) : []
      const effectiveSource = source === 'all' || !feedSources.some(feed => feed.id === source) ? 'all' : source
      const filteredApps = apps.filter(app => (
        (effectiveCategory === 'all' || app.category === effectiveCategory)
        && matches(queryLower, [app.name, app.repo, app.blurb])
      ))
      const filteredAwesome = awesome.filter(entry => (
        (effectiveAwesomeCategory === 'all' || entry.category === effectiveAwesomeCategory)
        && matches(queryLower, [entry.name, entry.repo, entry.blurb])
      ))
      const filteredFeeds = feedItems.filter(item => (
        (effectiveSource === 'all' || item.source === effectiveSource)
        && matches(queryLower, [item.title, item.summary, item.sourceTitle])
      ))

      const currentRefreshing = tab === 'rss'
        ? feeds.refreshing || feedsLoading
        : catalog.refreshing || catalogLoading
      const showToolbar = tab === 'rss'
        ? feeds.data !== null && !feedsAllFailed
        : catalog.data !== null
      const activeSearchPlaceholder = tab === 'apps'
        ? t('appsSearch')
        : tab === 'awesome' ? t('awesomeSearch') : t('rssSearch')
      const resultSummary = tab === 'apps'
        ? (catalog.data !== null
          ? t('appsResultCount', { shown: String(filteredApps.length), total: String(apps.length) })
          : '')
        : tab === 'awesome'
          ? (catalog.data !== null
            ? t('awesomeResultCount', { shown: String(filteredAwesome.length), total: String(awesome.length) })
            : '')
          : (feeds.data !== null && !feedsAllFailed
            ? t('feedsResultCount', { shown: String(filteredFeeds.length), total: String(feedItems.length) })
            : '')

      function clearFilters() {
        setQuery('')
        setCategory('all')
        setSource('all')
      }

      function selectTab(next) {
        if (next === tab) return
        setTab(next)
        clearFilters()
      }

      function handleTabKey(event, id) {
        const index = TAB_IDS.indexOf(id)
        let nextIndex = -1
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % TAB_IDS.length
        else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TAB_IDS.length) % TAB_IDS.length
        else if (event.key === 'Home') nextIndex = 0
        else if (event.key === 'End') nextIndex = TAB_IDS.length - 1
        if (nextIndex === -1) return
        event.preventDefault()
        const next = TAB_IDS[nextIndex]
        selectTab(next)
        const element = typeof document === 'undefined' ? null : document.getElementById(`komi-tab-${next}`)
        if (element !== null) element.focus()
      }

      function refresh() {
        if (tab === 'rss') loadFeeds(true)
        else loadCatalog(true)
      }

      function renderApps() {
        if (catalogLoading) return h(LoadingState, { label: t('loadingApps') })
        if (catalogError) {
          return h(ErrorState, { message: t('catalogFailed'), retryLabel: t('retry'), onRetry: () => loadCatalog(true) })
        }
        const notes = [
          h('p', { key: 'notice', className: 'komi-note' }, t('appsNotice')),
        ]
        if (catalog.data && catalog.data.live === false) {
          notes.push(h('p', { key: 'offline', className: 'komi-note komi-note-warn' }, t('githubUnavailable')))
        }
        if (catalog.error) {
          notes.push(h('p', { key: 'refresh', className: 'komi-note komi-note-warn' }, t('refreshFailed')))
        }
        const chipOptions = [
          { id: 'all', label: t('catAll') },
          ...appCategories.map(id => ({ id, label: categoryLabel('app', id, t) })),
        ]
        const content = filteredApps.length > 0
          ? h('div', { className: 'komi-grid' }, filteredApps.map(app => h(RepoCard, {
            key: app.repo,
            item: app,
            kind: 'app',
            t,
          })))
          : h(EmptyState, {
            title: apps.length === 0 ? t('emptyApps') : t('noResults'),
            hint: apps.length === 0 ? '' : t('noResultsHint'),
            actionLabel: apps.length === 0 ? '' : t('clearFilters'),
            onAction: apps.length === 0 ? null : clearFilters,
          })
        return h(React.Fragment, null,
          h(Chips, {
            label: t('filterCategory'),
            options: chipOptions,
            value: effectiveCategory,
            onSelect: (value) => { setCategory(value) },
          }),
          ...notes,
          content)
      }

      function renderAwesome() {
        if (catalogLoading) return h(LoadingState, { label: t('loadingApps') })
        if (catalogError) {
          return h(ErrorState, { message: t('catalogFailed'), retryLabel: t('retry'), onRetry: () => loadCatalog(true) })
        }
        const notes = [
          h('p', { key: 'notice', className: 'komi-note' }, t('awesomeNotice')),
        ]
        if (catalog.data && catalog.data.live === false) {
          notes.push(h('p', { key: 'offline', className: 'komi-note komi-note-warn' }, t('githubUnavailable')))
        }
        if (catalog.error) {
          notes.push(h('p', { key: 'refresh', className: 'komi-note komi-note-warn' }, t('refreshFailed')))
        }
        const chipOptions = [
          { id: 'all', label: t('catAll') },
          ...awesomeCategories.map(id => ({ id, label: categoryLabel('awesome', id, t) })),
        ]
        const content = filteredAwesome.length > 0
          ? h('div', { className: 'komi-grid' }, filteredAwesome.map(entry => h(RepoCard, {
            key: entry.repo,
            item: entry,
            kind: 'awesome',
            t,
          })))
          : h(EmptyState, {
            title: awesome.length === 0 ? t('emptyAwesome') : t('noResults'),
            hint: awesome.length === 0 ? '' : t('noResultsHint'),
            actionLabel: awesome.length === 0 ? '' : t('clearFilters'),
            onAction: awesome.length === 0 ? null : clearFilters,
          })
        return h(React.Fragment, null,
          h(Chips, {
            label: t('filterCategory'),
            options: chipOptions,
            value: effectiveAwesomeCategory,
            onSelect: (value) => { setCategory(value) },
          }),
          ...notes,
          content)
      }

      function renderFeeds() {
        if (feedsLoading) return h(LoadingState, { label: t('loadingFeeds') })
        if (feedsError || feedsAllFailed) {
          return h(ErrorState, {
            message: t('feedsFailed'),
            retryLabel: t('retry'),
            onRetry: () => loadFeeds(true),
          })
        }
        const notes = [
          h('p', { key: 'notice', className: 'komi-note' }, t('rssNotice')),
        ]
        if (feeds.data && feeds.data.errors && feeds.data.errors.length > 0) {
          const names = feeds.data.errors
            .map(entry => entry && (entry.title || entry.id))
            .filter(Boolean)
            .join(', ')
          notes.push(h('p', { key: 'partial', className: 'komi-note komi-note-warn' },
            names ? t('feedsUnavailable', { names }) : t('feedsPartial')))
        }
        if (feeds.error) {
          notes.push(h('p', { key: 'refresh', className: 'komi-note komi-note-warn' }, t('refreshFailed')))
        }
        const chipOptions = [
          { id: 'all', label: t('allFeeds') },
          ...feedSources.map(feed => ({ id: feed.id, label: feed.title })),
        ]
        const content = filteredFeeds.length > 0
          ? h('div', { className: 'komi-feed-list' }, filteredFeeds.map(item => h(FeedRow, {
            key: item.id,
            item,
            t,
          })))
          : h(EmptyState, {
            title: feedItems.length === 0 ? t('emptyFeeds') : t('noResults'),
            hint: feedItems.length === 0 ? '' : t('noResultsHint'),
            actionLabel: feedItems.length === 0 ? '' : t('clearFilters'),
            onAction: feedItems.length === 0 ? null : clearFilters,
          })
        return h(React.Fragment, null,
          h(Chips, {
            label: t('filterSource'),
            options: chipOptions,
            value: effectiveSource,
            onSelect: (value) => { setSource(value) },
          }),
          ...notes,
          content)
      }

      function tabButton(id, label, count) {
        return h('button', {
          key: id,
          type: 'button',
          role: 'tab',
          id: `komi-tab-${id}`,
          'aria-selected': tab === id,
          'aria-controls': 'komi-tabpanel',
          tabIndex: tab === id ? 0 : -1,
          className: 'komi-tab',
          onClick: () => selectTab(id),
          onKeyDown: event => handleTabKey(event, id),
        }, label, typeof count === 'number' ? h('span', { className: 'komi-tab-count' }, count) : null)
      }

      const panel = tab === 'apps' ? renderApps() : tab === 'awesome' ? renderAwesome() : renderFeeds()
      const activeHeading = tab === 'apps' ? t('tabApps') : tab === 'awesome' ? t('tabAwesome') : t('tabRss')

      return h('div', { className: 'komi-page' },
        h('style', null, CSS),
        h('div', { className: 'komi-scroll' },
          h('div', { className: 'komi-content' },
            h('div', { className: 'komi-heading' },
              h('div', { className: 'komi-heading-copy' },
                h('span', { className: 'komi-logo' }, h(StoreIcon, { size: 18 })),
                h('div', null,
                  h('h1', { className: 'komi-title' }, t('title')),
                  h('p', { className: 'komi-subtitle' }, t('subtitle')))),
              h('div', { className: 'komi-actions' },
                h('button', {
                  type: 'button',
                  className: 'komi-btn',
                  disabled: currentRefreshing,
                  onClick: refresh,
                },
                h('span', { className: currentRefreshing ? 'komi-spin' : undefined },
                  h(RefreshIcon, { size: 14 })),
                t(currentRefreshing ? 'refreshing' : 'refresh')))),
            h('div', {
              className: 'komi-tabs',
              role: 'tablist',
              'aria-label': t('tabsLabel'),
            },
            tabButton('apps', t('tabApps'), catalog.data ? apps.length : undefined),
            tabButton('awesome', t('tabAwesome'), catalog.data ? awesome.length : undefined),
            tabButton('rss', t('tabRss'), feeds.data ? feedItems.length : undefined)),
            showToolbar
              ? h(SearchBox, {
                value: query,
                onChange: setQuery,
                placeholder: activeSearchPlaceholder,
                label: t('searchLabel'),
              })
              : null,
            h('div', {
              id: 'komi-tabpanel',
              role: 'tabpanel',
              'aria-labelledby': `komi-tab-${tab}`,
            },
            h('h2', { className: 'komi-sr' }, activeHeading),
            h('p', {
              className: 'komi-sr',
              role: 'status',
              'aria-live': 'polite',
              'aria-atomic': 'true',
            }, resultSummary),
            panel),
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: DICT }), 'komi-store: dictionaries')
        const t = ctx.locale.bind(NS)
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ t }),
        }, KomiStorePage))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 2,
          locale: NS,
          label: () => t('nav'),
        }, StoreIcon))
      },
    }
  },
})
