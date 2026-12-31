// SPDX-License-Identifier: GPL-3.0-or-later
// Le jeu lui-même, sans connexion. Les enquêtes de l'étagère sont gardées par engine/ui/offline.ts.
const SHELL = 'bastiac-jeu-__VERSION__'
const FILES = __FILES__
addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((x) => x.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))
    // Pendant une publication, l'ancienne page peut arriver avec les nouveaux fichiers. On garde alors ce qu'on avait, et on réessaiera.
    .then(() => x.match('./')).then((page) => page.text()).then(async (page) => { if (!page.includes(FILES[1])) { await caches.delete(SHELL); throw new Error('publication en cours') } }))
    .then(() => skipWaiting()))
})
addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((x) => x.startsWith('bastiac-jeu-') && x !== SHELL).map((x) => caches.delete(x)))).then(() => clients.claim()))
})
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  // La page vient du site quand il répond : une nouvelle édition arrive sans rien faire.
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(async () => (await caches.match('./')) ?? Response.error()))
  else e.respondWith(caches.match(e.request, { ignoreVary: true }).then((x) => x ?? fetch(e.request)))
})
