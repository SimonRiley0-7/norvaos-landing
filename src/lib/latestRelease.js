const FALLBACK_URLS = {
  mac: 'https://github.com/SimonRiley0-7/landingpage-install/releases/download/v1.0.63/NORVA-1.0.63-arm64.dmg',
  win: 'https://github.com/SimonRiley0-7/landingpage-install/releases/download/v1.0.63/NORVA-Setup-1.0.63.exe',
  version: 'v1.0.63',
};

let cachedPromise = null;
let cachedAt = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

export async function getLatestDownloadUrls() {
  const now = Date.now();
  if (cachedPromise && now - cachedAt < CACHE_TTL_MS) {
    return cachedPromise;
  }

  cachedAt = now;
  cachedPromise = fetch('https://api.github.com/repos/SimonRiley0-7/landingpage-install/releases/latest')
    .then((res) => (res.ok ? res.json() : null))
    .then((rel) => {
      if (!rel || !Array.isArray(rel.assets)) return FALLBACK_URLS;
      const dmg = rel.assets.find((a) => (a.name || '').toLowerCase().endsWith('.dmg'));
      const exe = rel.assets.find((a) => (a.name || '').toLowerCase().endsWith('.exe'));
      return {
        mac: dmg?.browser_download_url || FALLBACK_URLS.mac,
        win: exe?.browser_download_url || FALLBACK_URLS.win,
        version: rel.tag_name || null,
      };
    })
    .catch(() => FALLBACK_URLS);

  return cachedPromise;
}
