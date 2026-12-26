// Con conexión enseña la versión más reciente; sin cobertura (o si tarda más de 2,5 s), la copia guardada.
const C = 'armario';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.add('./'))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const clave = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(C).then(async c => {
    const guardada = await c.match(clave);
    const nueva = fetch(clave, { cache: 'no-cache' }).then(r => { if (r.ok && !r.redirected) c.put(clave, r.clone()); return r; });
    if (!guardada) return nueva;
    e.waitUntil(nueva.catch(() => {}));
    return Promise.race([nueva.then(r => r.ok ? r : guardada, () => guardada), new Promise(r => setTimeout(r, 2500, guardada))]);
  }));
});
