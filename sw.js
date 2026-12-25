/* Exponentra service worker: makes the app open and work without internet. */
const V = 'exponentra-v1.3.3';
const SHELL = ["/", "/index.html", "/manifest.json", "/app.js", "/breakdown-data.js", "/breakdown-pyq.js", "/breakdown.css", "/breakdown.js", "/chapter-analytics.js", "/chart.umd.js", "/dark.css", "/dark.js", "/deadline.js", "/exam.js", "/init.js", "/light.css", "/mocks.js", "/planner.js", "/question-view.js", "/revision-data.js", "/revision.js", "/sticky.js", "/study.js", "/style.css", "/syllabus-data.js", "/syllabus.js", "/topic-catalog.js", "/icon.svg", "/icon-192.png", "/icon-512.png", "/maskable-512.png", "/apple-touch-icon.png", "/favicon-32.png", "/pwa.js"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
const timeout = ms => new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms));
async function networkFirst(req, fallback) {
  const c = await caches.open(V);
  try {
    const res = await Promise.race([fetch(req), timeout(4000)]);
    if (res && res.ok) c.put(req, res.clone());
    return res;
  } catch (e) {
    return (await c.match(req, { ignoreSearch: true })) || (fallback && await c.match(fallback)) || Response.error();
  }
}
async function staleWhileRevalidate(req) {
  const c = await caches.open(V), hit = await c.match(req);
  const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await net) || Response.error();
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname.endsWith('googleapis.com') || u.hostname.endsWith('gstatic.com')) { e.respondWith(staleWhileRevalidate(r)); return; }   // fonts
  if (u.origin !== location.origin) return;                                    // Firebase, GitHub and other sites go straight to the network
  if (u.pathname.startsWith('/mocks/') || u.pathname.startsWith('/_vercel/')) return;
  if (u.pathname === '/sitemap.xml' || u.pathname === '/robots.txt') return;
  if (r.mode === 'navigate') { e.respondWith(networkFirst(r, '/index.html')); return; }
  e.respondWith(networkFirst(r));
});
