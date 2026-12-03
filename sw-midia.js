// MEB · Mi Día — v17.94
// Guarda en el celular la página de Mi Día (y Gastos) para que se pueda ABRIR sin señal.
// No guarda datos ni pedidos al servidor: eso lo maneja la cola de Mi Día.
// Siempre intenta primero la versión nueva de internet; si no hay señal, usa la guardada.
const CACHE = 'meb-midia-v1794';
const PAGINAS = ['mi-dia.html', 'gastos.html'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(
    PAGINAS.map(p => c.add(new Request(p, { cache: 'reload' })).catch(() => {}))
  )));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('meb-midia-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  const pagina = PAGINAS.find(p => u.pathname.endsWith('/' + p));
  if (!pagina) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r && r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(pagina, copia)); }
        return r;
      })
      .catch(() => caches.match(pagina))
  );
});
