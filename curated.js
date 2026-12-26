/**
 * Curated seeds for the Komi Store browser. GitHub metadata (stars, language,
 * last update) is fetched live; these entries give each repo a stable name,
 * category, and short description even when GitHub is unavailable.
 */

export const APPS = [
  { repo: 'komi-store/komi-store', name: 'Komi Store', category: 'system', blurb: 'Open-source app store for releases on GitHub, Codeberg and Forgejo.' },
  { repo: 'zed-industries/zed', name: 'Zed', category: 'dev', blurb: 'High-performance, multiplayer code editor.' },
  { repo: 'obsproject/obs-studio', name: 'OBS Studio', category: 'media', blurb: 'Live streaming and screen recording software.' },
  { repo: 'localsend/localsend', name: 'LocalSend', category: 'network', blurb: 'Cross-platform alternative to AirDrop for sharing files locally.' },
  { repo: 'keepassxreboot/keepassxc', name: 'KeePassXC', category: 'security', blurb: 'Cross-platform community-driven password manager.' },
  { repo: 'zen-browser/desktop', name: 'Zen Browser', category: 'network', blurb: 'Calm, customizable browser built on Firefox.' },
  { repo: 'qbittorrent/qBittorrent', name: 'qBittorrent', category: 'network', blurb: 'Free BitTorrent client with a clean desktop interface.' },
  { repo: 'logseq/logseq', name: 'Logseq', category: 'productivity', blurb: 'Privacy-first knowledge base and note-taking app.' },
  { repo: 'laurent22/joplin', name: 'Joplin', category: 'productivity', blurb: 'Privacy-focused note-taking app with sync.' },
  { repo: 'bitwarden/clients', name: 'Bitwarden', category: 'security', blurb: 'Open-source password manager client apps.' },
  { repo: 'godotengine/godot', name: 'Godot Engine', category: 'dev', blurb: 'Multi-platform 2D and 3D game engine.' },
  { repo: 'FreeCAD/FreeCAD', name: 'FreeCAD', category: 'design', blurb: 'Free and open-source parametric 3D CAD modeler.' },
  { repo: 'KDE/kdenlive', name: 'Kdenlive', category: 'media', blurb: 'Free and open-source video editor.' },
  { repo: 'neovim/neovim', name: 'Neovim', category: 'dev', blurb: 'Vim-based text editor focused on extensibility and usability.' },
]

export const AWESOME = [
  { repo: 'sindresorhus/awesome', name: 'Awesome', category: 'lists', blurb: 'The original index of awesome lists about all kinds of topics.' },
  { repo: 'awesome-selfhosted/awesome-selfhosted', name: 'Awesome Selfhosted', category: 'selfhosted', blurb: 'Free software network services and web applications you can self-host.' },
  { repo: 'vinta/awesome-python', name: 'Awesome Python', category: 'dev', blurb: 'A curated list of Python frameworks, libraries and tools.' },
  { repo: 'rust-unofficial/awesome-rust', name: 'Awesome Rust', category: 'dev', blurb: 'A curated list of Rust code, libraries and resources.' },
  { repo: 'avelino/awesome-go', name: 'Awesome Go', category: 'dev', blurb: 'A curated list of Go frameworks, libraries and software.' },
  { repo: 'inputsh/awesome-linux', name: 'Awesome Linux', category: 'platforms', blurb: 'Projects and resources that make Linux a great desktop.' },
  { repo: 'awesome-foss/awesome-sysadmin', name: 'Awesome Sysadmin', category: 'selfhosted', blurb: 'Curated open-source sysadmin resources and tools.' },
  { repo: 'dkhamsing/open-source-ios-apps', name: 'Open-source iOS apps', category: 'platforms', blurb: 'Collaborative list of open-source iOS applications.' },
  { repo: 'offa/android-foss', name: 'Android FOSS', category: 'platforms', blurb: 'A list of free and open-source software for Android.' },
  { repo: 'jaywcjlove/awesome-mac', name: 'Awesome Mac', category: 'platforms', blurb: 'A collection of high-quality macOS applications and tools.' },
  { repo: 'unicodeveloper/awesome-opensource-apps', name: 'Awesome open-source apps', category: 'apps', blurb: 'Curated list of open-source web and mobile applications.' },
  { repo: 'ChristosChristofidis/awesome-deep-learning', name: 'Awesome Deep Learning', category: 'ai', blurb: 'Tutorials, projects and resources for deep learning.' },
]

export const FEEDS = [
  { id: 'komi-blog', title: 'Komi Store blog', kind: 'blog', url: 'https://komistore.app/blog/feed.xml', site: 'https://komistore.app/blog/' },
  { id: 'komi-releases', title: 'Komi Store releases', kind: 'releases', url: 'https://github.com/komi-store/komi-store/releases.atom', site: 'https://github.com/komi-store/komi-store/releases' },
  { id: 'obs-releases', title: 'OBS Studio releases', kind: 'releases', url: 'https://github.com/obsproject/obs-studio/releases.atom', site: 'https://github.com/obsproject/obs-studio/releases' },
  { id: 'localsend-releases', title: 'LocalSend releases', kind: 'releases', url: 'https://github.com/localsend/localsend/releases.atom', site: 'https://github.com/localsend/localsend/releases' },
  { id: 'keepassxc-releases', title: 'KeePassXC releases', kind: 'releases', url: 'https://github.com/keepassxreboot/keepassxc/releases.atom', site: 'https://github.com/keepassxreboot/keepassxc/releases' },
  { id: 'zen-releases', title: 'Zen Browser releases', kind: 'releases', url: 'https://github.com/zen-browser/desktop/releases.atom', site: 'https://github.com/zen-browser/desktop/releases' },
  { id: 'qbittorrent-releases', title: 'qBittorrent releases', kind: 'releases', url: 'https://github.com/qbittorrent/qBittorrent/releases.atom', site: 'https://github.com/qbittorrent/qBittorrent/releases' },
  { id: 'joplin-releases', title: 'Joplin releases', kind: 'releases', url: 'https://github.com/laurent22/joplin/releases.atom', site: 'https://github.com/laurent22/joplin/releases' },
  { id: 'kdenlive-releases', title: 'Kdenlive releases', kind: 'releases', url: 'https://github.com/KDE/kdenlive/releases.atom', site: 'https://github.com/KDE/kdenlive/releases' },
]

/** One GitHub search query resolves every curated repo in a single API call. */
export function githubSearchQuery() {
  return [...APPS, ...AWESOME].map(entry => `repo:${entry.repo}`).join(' ')
}
