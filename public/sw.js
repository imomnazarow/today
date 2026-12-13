// today — oddiy service worker: ilovani telefonga örnatişga va tez yüklanişga yordam beradi
const CACHE = 'today-v1'
const SHELL = ['/', '/favicon.png', '/logo-white.png', '/logo-blue.png', '/icon-192.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  )
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return // YouTube va boşqa saytlarga tegmaymiz

  if (req.mode === 'navigate') {
    // Sahifa: avval internet, bölmasa keşdagi nusxa
    e.respondWith(
      fetch(req)
        .then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put('/', copy)); return r })
        .catch(() => caches.match('/'))
    )
    return
  }
  // Fayllar: keşdan körsat, fonda yangila
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) } return r })
        .catch(() => hit)
      return hit || net
    })
  )
})
