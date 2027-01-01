// Lets the site open without internet. It keeps a copy of the site's own files and uses it only when the real ones can't be
// reached, so people who are online always get the newest page and its newest security rules.
// It never touches lists (/api) or anything from another site, such as shop pictures.
// If this ever has to be switched off, publish an sw.js that deletes this cache and unregisters itself. Don't just remove the file.
const NAME = 'gift-list-site', WAIT = 5000
const FILES = ['/agent.js', '/', '/app.js', '/arrange.js', '/art.js', '/away.js', '/cover.js', '/covered.js', '/how-it-works', '/linkname.js', '/meet.js', '/nerds', '/nerds.js', '/papers.js', '/picture.js', '/pieces.js', '/qr.js', '/record.js', '/rules.js', '/scan.js', '/secret.js',
  '/shops.js', '/store.js', '/style.css', '/themes.js', '/themes/index.json', '/vendor/scan.js', '/vendor/sign.js', '/where.js', '/wrap.js'] // a test checks that nothing is missing
const BASE = new URL(self.registration.scope).pathname.slice(0, -1) // the copy on GitHub lives in a folder
const nameOf = url => { const { origin, pathname } = new URL(url); return origin === location.origin && pathname.startsWith(`${BASE}/`) ? pathname.slice(BASE.length) : null }

// Themes come and go without this file changing, so their pictures are read from the themes' own list. Every one is kept, not only
// those in use, so any list looks right without a connection.
const isTheme = name => name?.startsWith('/themes/')
async function keepThemes(kept, list) {
  const { themes } = await list.json(), files = themes.flatMap(t => (typeof t.art === 'object' ? [t.art.header, t.art.icon, t.art.bow, ...t.art.papers].filter(Boolean).map(f => `/themes/${t.id}/${f}`) : []))
  for (const f of new Set(files)) if (!await kept.match(BASE + f)) await kept.add(new Request(BASE + f, { cache: 'reload' })).catch(() => {}) // next time, then
}

self.addEventListener('install', e => {
  self.skipWaiting()
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(BASE + f, { cache: 'reload' })))).then(async () => { const kept = await caches.open(NAME); await keepThemes(kept, await kept.match(`${BASE}/themes/index.json`)) }))
})
self.addEventListener('activate', e => e.waitUntil((async () => {
  const kept = await caches.open(NAME)
  for (const r of await kept.keys()) { const name = nameOf(r.url); if (!FILES.includes(name) && !isTheme(name)) await kept.delete(r) }
})()))

self.addEventListener('fetch', e => {
  const { request } = e, name = nameOf(request.url)
  // Each theme's own address, such as /christmas-snow, is the main page with other words for chat apps. So the main page's copy stands in.
  const main = request.mode === 'navigate' && /^\/[a-z0-9-]+$/.test(name) && !FILES.includes(name)
  if (request.method !== 'GET' || !(FILES.includes(name) || isTheme(name) || main)) return
  e.respondWith((async () => {
    const kept = await caches.open(NAME), old = await kept.match(BASE + (main ? '/' : name))
    const stop = new AbortController(), timer = old && setTimeout(() => stop.abort(), WAIT) // a bad connection counts as none
    try {
      const fresh = await fetch(request, { signal: stop.signal })
      clearTimeout(timer) // it has started to arrive, so let it finish
      if (fresh.ok && !fresh.redirected && !main) {
        const list = name === '/themes/index.json' && fresh.clone()
        e.waitUntil(kept.put(BASE + name, fresh.clone()).then(() => list && keepThemes(kept, list)))
      }
      return fresh.status >= 500 && old ? old : fresh
    } catch (err) { if (old) return old; throw err }
  })())
})

// A note about covered gifts was tapped (see sendNotes in app.js). Its address never leaves this device.
self.addEventListener('notificationclick', e => {
  const url = e.notification.data?.url
  e.notification.close()
  if (url) e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(open => open.find(c => c.url === url)?.focus() ?? clients.openWindow(url)))
})
