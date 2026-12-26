# Komi Store for DeepSeek Harness

Adds a **Komi Store** entry to the Web sidebar. The entry opens a global page with three sections:

- **Apps** — curated open-source apps that publish desktop or mobile releases. Cards show the repo, category, stars, language, and last update.
- **Awesome repos** — curated awesome lists for software, self-hosting, and platforms.
- **RSS** — the Komi Store blog plus release headlines from selected app repos, parsed from RSS 2.0 and Atom feeds.

Discovery only: cards open GitHub or the original article in a new browser tab. This plugin does not install or update software.

## Data flow

- The Host fetches GitHub metadata with one search request for all curated repos (`api.github.com/search/repositories`) and fetches the listed public feeds over HTTPS.
- Responses are cached on the Host (10 minutes for GitHub stats, 5 minutes for feeds, 1 minute after a failure). The **Refresh** button bypasses the cache.
- Routes: `GET /komi-store/catalog` and `GET /komi-store/feeds`, guarded by the Web connection trust fence.
- No user-supplied URL or GitHub query is accepted. Feed HTML is stripped to plain text before it reaches the page, and only `http(s)` links are kept.

## Install

The bundle lives at `~/Projects/dsh-komi-store`. Install it from **Plugins → Add plugin** with this local directory, or use the plugin manager's `install_bundle` action. After installation, **Komi Store** appears in the Web sidebar below **Plugins**.

## Compatibility

Requires the Web client slots `sidebar.panellist` and `main`. It uses only theme tokens (`--dsw-alias-*`) for page styling, plus the standard `--dsh-frame-top-clearance` on macOS.
