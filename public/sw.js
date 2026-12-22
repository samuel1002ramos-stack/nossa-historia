// Service worker: permite instalar o site como aplicativo e abrir mesmo sem sinal.
// Estratégia: tenta a internet primeiro (para sempre mostrar a versão mais nova);
// se estiver sem internet, usa a última cópia guardada.
const CACHE = 'nossa-historia-v1'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  if (new URL(req.url).origin !== self.location.origin) return

  event.respondWith(
    fetch(req)
      .then((resp) => {
        const copia = resp.clone()
        caches.open(CACHE).then((c) => c.put(req, copia))
        return resp
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  )
})
