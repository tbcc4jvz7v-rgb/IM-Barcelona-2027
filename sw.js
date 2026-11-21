// Road to Barcelona — network-first application shell, offline fallback.
const CACHE = 'road-to-barcelona-shell-20261121-networkfirst-1';
const ASSETS = ['./', './index.html', './style.css', './app.js', './training-plan.json', './manifest.webmanifest', './icon.svg'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('road-to-barcelona-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const relevant = request.mode === 'navigate' || /\/(?:index\.html|app\.js|style\.css|sw\.js|training-plan\.json|manifest\.webmanifest|icon\.svg)$/.test(url.pathname);
  if (!relevant) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request, {cache:'no-store'});
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      return (await cache.match(request, {ignoreSearch:true})) || (request.mode === 'navigate' ? await cache.match('./index.html') : Response.error());
    }
  })());
});
