// SPDX-License-Identifier: GPL-3.0-or-later
import type { Listed } from 'virtual:catalogue'

/** Les enquêtes de l'étagère, jouables sans connexion. Les autres restent en ligne. Les parties, les points et les notes sont ailleurs : rien ici ne les efface. */
const STORE = 'bastiac-enquetes'
/** Le jeu en un seul fichier a déjà tout. */
export const online = ((): boolean => {
  // Une page isolée dans une autre peut refuser jusqu'à la question.
  try { return location.protocol.startsWith('http') && !!navigator.serviceWorker && !!window.caches } catch { return false }
})()

if (online && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js').catch(() => { /* Sans lui, on joue en ligne. */ })

let last: Promise<unknown> = Promise.resolve()

/** Garde exactement ces enquêtes. Faux si l'une d'elles n'a pas pu être téléchargée : on réessaiera au prochain lancement. */
export function keep(mine: Listed[]): Promise<boolean> {
  // Deux rangements à la fois se gêneraient.
  const next = last.then(async () => {
    if (!online) return true
    try {
      const store = await caches.open(STORE)
      const all = await Promise.all(mine.map(async (x) => {
        try {
          const urls = [(await x.open()).url, new URL(x.cover, document.baseURI).href]
          await Promise.all(urls.map(async (url) => { if (!await store.match(url)) await store.add(url) }))
          return urls
        } catch { return undefined }
      }))
      const whole = all.every((x) => x !== undefined)
      // On ne jette rien tant qu'il manque une nouvelle version. Une enquête retirée part au prochain passage.
      const wanted = new Set(all.flatMap((x) => x ?? []))
      if (whole) for (const { url } of await store.keys()) if (!wanted.has(url)) await store.delete(url)
      return whole
    } catch { return false }
  })
  last = next
  return next
}
