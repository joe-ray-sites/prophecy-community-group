// Prophecy offline service worker. Holds the pages, the 3D scene, the fonts, the Bible passages and the transcripts, so everything
// but the recordings and videos works with no signal after one visit. The version in CACHE is set by tools/build.py
// from the files themselves. Every app on this address shares one origin: only ever delete "prophecy-" caches.
const CACHE = 'prophecy-b516e06a06';
const PRE = [
 "./",
 "index.html",
 "manifest.json",
 "assets/icon-192.png",
 "assets/icon-512.png",
 "assets/apple-touch-icon.png",
 "assets/words/talk.json?v=e4fb3eb3",
 "assets/bible.json?v=3fde443e",
 "assets/boards/daniel.webp?v=05bce2c4",
 "assets/boards/dragon.webp?v=05bce2c4",
 "assets/boards/readings.webp?v=05bce2c4",
 "assets/fonts/assistant-hebrew.woff2?v=4889f1d1",
 "assets/fonts/assistant-latin.woff2?v=93ba70e4",
 "assets/fonts/bellefair-hebrew.woff2?v=aceba609",
 "assets/fonts/bellefair-latin.woff2?v=2a5c6d67",
 "assets/fonts/frank-hebrew.woff2?v=882f7b8c",
 "assets/fonts/frank-latin.woff2?v=45643b39",
 "assets/vision/king-night.webp?v=6505afe3",
 "assets/vision/king.webp?v=007e36bf",
 "assets/vision/mountain-night.webp?v=202ff267",
 "assets/vision/mountain.webp?v=cc32eafc"
];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('prophecy-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/audio/') || e.request.headers.has('range')) return;   // recordings always stream
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((k) => k.put('index.html', c)); } return r; }).catch(() => caches.open(CACHE).then((k) => k.match('index.html')))); return; }
  e.respondWith(caches.open(CACHE).then((k) => k.match(e.request).then((m) => m || fetch(e.request).then((r) => { if (r.ok) k.put(e.request, r.clone()); return r; }))));
});
