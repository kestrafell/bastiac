// SPDX-License-Identifier: GPL-3.0-or-later
import { headOf } from '../rules/party'
import type { Session } from '../rules/session'
import type { Entry } from '../rules/types'
import { IDEAS, isIdea, markTrial, onShelf, putOnShelf, readJson, readStars, savedGame, saveGame, SENT, SHELF, SOLVED, STARS, started, trialDone, WHY, writeJson } from './save'

/** Le premier mot dit quel jeu et quelle version du code. */
const HEAD = 'BASTIAC1'
type Bag = Record<string, unknown>
const bag = (x: unknown): Bag => x && typeof x === 'object' && !Array.isArray(x) ? x as Bag : {}
const words = (x: unknown): string[] => Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []

/** Tout ce que le jeu garde ici, en un texte sans espace. Le point final dit qu'il est entier. */
export function backup(cases: Entry[], minis: Entry[] = []): string {
  const games = Object.fromEntries([...cases, ...minis].flatMap((c) => { const x = savedGame(c); return x ? [[c.id, x.game]] : [] }))
  const all = { shelf: readJson(SHELF) ?? onShelf(cases).map((c) => c.id), solved: readJson(SOLVED), stars: readJson(STARS), sent: readJson(SENT), why: readJson(WHY), ideas: readJson(IDEAS), trial: trialDone(), games }
  const bytes = new TextEncoder().encode(JSON.stringify(all))
  return `${HEAD}.${btoa(Array.from(bytes, (x) => String.fromCharCode(x)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.`
}

const SHELF_HEAD = 'BASTIAC-ETAGERE'
/** Les titres de l'étagère et leurs étoiles, à lire, puis un code court. Rien de personnel. */
export function shareShelf(cases: Entry[]): string {
  const mine = onShelf(cases)
  const titles = mine.map((c) => `${c.title} ${'★'.repeat(readStars(`enquete:${c.id}`))}`.trim())
  return `Mes enquêtes de Bastiac : ${titles.join(', ')}\n${SHELF_HEAD}${mine.map((c) => `.${c.id}`).join('')}`
}

/** Ajoute le contenu d'un code à ce qui est déjà là, sans rien effacer. Rien si le code est abîmé. */
export function restore(cases: Entry[], text: string, minis: Entry[] = []): 'tout' | 'etagere' | undefined {
  const titles = /BASTIAC-ETAGERE((?:\.[a-z0-9-]+)+)/.exec(text)?.[1].slice(1).split('.')
  const known = cases.filter((c) => titles?.includes(c.id))
  if (known.length > 0) {
    for (const c of known) putOnShelf(cases, c, true)
    return 'etagere'
  }
  const code = /BASTIAC1\.([\w-]+)\./.exec(text.replace(/\s+/g, ''))?.[1]
  if (!code) return undefined
  let all: Bag
  try {
    const raw = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
    all = bag(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(raw, (x) => x.charCodeAt(0)))))
  } catch {
    return undefined
  }
  if (Array.isArray(all.shelf)) writeJson(SHELF, words(all.shelf))
  const mine = bag(readJson(SOLVED))
  const theirs = bag(all.solved)
  writeJson(SOLVED, Object.fromEntries([...new Set([...Object.keys(mine), ...Object.keys(theirs)])].map((id) => [id, [...new Set([...words(mine[id]), ...words(theirs[id])])]])))
  for (const [key, value] of [[STARS, all.stars], [SENT, all.sent], [WHY, all.why]] as const) writeJson(key, { ...bag(readJson(key)), ...bag(value) })
  const ideas = [readJson(IDEAS), all.ideas].flatMap((x) => Array.isArray(x) ? x.filter(isIdea) : [])
  writeJson(IDEAS, ideas.filter((x, i) => ideas.findIndex((y) => y.id === x.id) === i))
  if (all.trial === true) markTrial()
  for (const c of [...cases, ...minis]) {
    // Une partie commencée ici reste la bonne.
    const game = bag(all.games)[c.id]
    // L'enquête vérifiera la partie en l'ouvrant : elle n'est peut-être pas encore sur cet appareil.
    if (!started(c) && sound(c, game)) saveGame(c, game as Session)
  }
  return 'tout'
}

function sound(c: Entry, game: unknown): boolean {
  const { code } = bag(game)
  const head = typeof code === 'string' ? headOf(code) : undefined
  return head?.id === c.id && head.version === c.version
}
