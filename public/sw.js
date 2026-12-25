// Lets the site open without internet. It keeps a copy of the site's own files and uses it only when the real ones can't be
// reached, so people who are online always get the newest page and its newest security rules.
// It never touches lists (/api) or anything from another site, such as shop pictures.
// If this ever has to be switched off, publish an sw.js that deletes this cache and unregisters itself. Don't just remove the file.
const NAME = 'gift-list-site', WAIT = 5000
const FILES = ['/', '/app.js', '/art.js', '/away.js', '/cover.js', '/linkname.js', '/meet.js', '/nerds.js', '/picture.js', '/pieces.js', '/record.js', '/rules.js', '/secret.js',
  '/shops/amazon.js', '/shops/bestbuy.js', '/shops/darntough.js', '/shops/index.js', '/shops/shopify.js', '/shops/target.js',
  '/store.js', '/style.css', '/vendor/sign.js', '/where.js'] // a test checks that nothing is missing
const BASE = new URL(self.registration.scope).pathname.slice(0, -1) // the copy on GitHub lives in a folder
const nameOf = url => { const { origin, pathname } = new URL(url); return origin === location.origin && pathname.startsWith(`${BASE}/`) ? pathname.slice(BASE.length) : null }

self.addEventListener('install', e => {
  self.skipWaiting()
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(BASE + f, { cache: 'reload' })))))
})
self.addEventListener('activate', e => e.waitUntil((async () => {
  const kept = await caches.open(NAME)
  for (const r of await kept.keys()) if (!FILES.includes(nameOf(r.url))) await kept.delete(r)
})()))

self.addEventListener('fetch', e => {
  const { request } = e, name = nameOf(request.url)
  if (request.method !== 'GET' || !FILES.includes(name)) return
  e.respondWith((async () => {
    const kept = await caches.open(NAME), old = await kept.match(BASE + name)
    const stop = new AbortController(), timer = old && setTimeout(() => stop.abort(), WAIT) // a bad connection counts as none
    try {
      const fresh = await fetch(request, { signal: stop.signal })
      clearTimeout(timer) // it has started to arrive, so let it finish
      if (fresh.ok && !fresh.redirected) e.waitUntil(kept.put(BASE + name, fresh.clone()))
      return fresh.status >= 500 && old ? old : fresh
    } catch (err) { if (old) return old; throw err }
  })())
})
