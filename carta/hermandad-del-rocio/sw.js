/* Hermandad del Rocío — service worker: la carta se instala como app y funciona sin internet.
   - Páginas: primero la red (para ver siempre lo último) y, sin conexión, la última copia guardada.
   - Archivos de la web (_next/static, iconos, alérgenos, fuentes): se guardan y se sirven al instante.
   - Firestore no se toca: los datos en vivo siguen llegando como siempre. */
const VERSION = 'hermandad-v12' // v12 (20/12/2026): panel más sencillo para Manuel, con vídeo de ayuda; v11 (16/12/2026, noche): precios nuevos y el variado de chacina, para que la carta abierta se ponga al día; v10 (16/12/2026, noche): comprobación de que la carta se pone al día sola en la primera visita; v9 (16/12/2026, noche): la carta se pone al día sola, sin recargar (Sergio): las páginas se piden siempre al servidor, sin la copia guardada del navegador; v8 (16/12/2026, noche): el panel también, con los colores de la Purísima; v7 (16/12/2026, noche): la carta pasa a los colores de la Purísima (Manuel la eligió), con iconos e imagen de compartir nuevos; v6 (16/12/2026, noche): temas de prueba ?tema=pavo y ?tema=purisima, y los escudos en plata y en azul; v5 (16/12/2026, tarde): escudo dorado sin marco en la carta y en los iconos; v4: iconos con el escudo. Los PNG se sirven de la caché, así que hay que cambiarla
// La carta vive en donmonty.es/carta/hermandad-del-rocio/ (lib/basePath.ts)
const BASE = '/carta/hermandad-del-rocio'
const PAGES = ['/', '/menu/admin/', '/menu/tapas/', '/menu/medias/', '/menu/alergenos/'].map((p) => BASE + p)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => Promise.all(PAGES.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

/* La página avisa de los archivos que ya cargó antes de que existiera el service worker */
self.addEventListener('message', (event) => {
  const urls = event.data && event.data.type === 'cache-urls' ? event.data.urls : null
  if (!Array.isArray(urls)) return
  event.waitUntil(
    caches.open(VERSION).then((cache) =>
      Promise.all(urls.map((u) => cache.match(u).then((hit) => hit || cache.add(u).catch(() => {}))))
    )
  )
})

const isStatic = (url) =>
  url.pathname.startsWith(BASE + '/_next/static/') ||
  url.pathname.startsWith(BASE + '/alergenos/') ||
  /\.(png|svg|ico|webmanifest|woff2?)$/.test(url.pathname)

async function cacheFirst(req) {
  const cache = await caches.open(VERSION)
  const hit = await cache.match(req)
  if (hit) return hit
  const res = await fetch(req)
  if (res.ok) cache.put(req, res.clone())
  return res
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(VERSION)
  const hit = await cache.match(req)
  const net = fetch(req)
    .then((res) => {
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone())
      return res
    })
    .catch(() => hit)
  return hit || net
}

/* Pide siempre la versión del servidor: nunca la copia que el navegador guarda por su cuenta (antes, hasta una hora) */
const fetchFresh = (req) =>
  req.mode === 'navigate'
    ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => (res.redirected ? fetch(req) : res))
    : fetch(new Request(req, { cache: 'no-cache' }))

async function networkFirst(req, fallbackUrl) {
  const cache = await caches.open(VERSION)
  try {
    const res = await Promise.race([
      fetchFresh(req),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000)),
    ])
    if (res.ok) cache.put(req, res.clone())
    return res
  } catch (err) {
    const hit = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true }))
    if (hit) return hit
    if (fallbackUrl) {
      const fb = await cache.match(fallbackUrl)
      if (fb) return fb
    }
    throw err
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || req.headers.has('range') || req.url.endsWith('.mp4')) return
  const url = new URL(req.url)

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(req))
    return
  }
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE + '/')) return

  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req, url.pathname.startsWith(BASE + '/menu/admin') ? BASE + '/menu/admin/' : BASE + '/menu/tapas/'))
    return
  }
  if (isStatic(url)) {
    event.respondWith(cacheFirst(req))
    return
  }
  event.respondWith(networkFirst(req))
})
