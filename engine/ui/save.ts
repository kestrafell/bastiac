// SPDX-License-Identifier: GPL-3.0-or-later
import { cleanReasons } from '../rules/votes'
import { NAMES, type Idea } from '../rules/ideas'
import { headOf, parseCode } from '../rules/party'
import { cardsOf, CREDIBILITY, LATER, leadsLeft, poem, type Session } from '../rules/session'
import type { Case, Entry } from '../rules/types'

/** Une partie en cours par enquête. */
const keyOf = (c: Entry): string => `bastiac.partie.${c.id}`
/** L'ancienne clé, quand il n'y avait qu'une enquête. */
const OLD = 'bastiac.partie'
export const SOLVED = 'bastiac.resolues'
const TRIED = 'bastiac.essai'

/** L'essai guidé ne s'impose qu'une fois. */
export function trialDone(): boolean {
  try { return localStorage.getItem(TRIED) !== null } catch { return false }
}

export function markTrial(): void {
  try { localStorage.setItem(TRIED, 'fait') } catch { /* Navigation privée. */ }
}

export function save(c: Case, s: Session): void {
  try { localStorage.setItem(keyOf(c), JSON.stringify(s)) } catch { /* Navigation privée : on joue sans sauvegarde. */ }
}

export function forget(c: Case): void {
  try {
    localStorage.removeItem(keyOf(c))
    if (read(c, OLD)) localStorage.removeItem(OLD)
  } catch { /* Rien à oublier. */ }
}

/** Les intrigues résolues d'une enquête. Ce qui n'existe pas ou plus ne compte pas. */
export function solved(c: Entry): string[] {
  const all = readSolved()[c.id]
  return Array.isArray(all) ? c.intrigues.map((i) => i.id).filter((id) => all.includes(id)) : []
}

export function addSolved(c: Entry, intrigue: string): void {
  try { localStorage.setItem(SOLVED, JSON.stringify({ ...readSolved(), [c.id]: [...new Set([...solved(c), intrigue])] })) } catch { /* Navigation privée. */ }
}

function readSolved(): Record<string, unknown> {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(SOLVED) ?? '{}')
    return all && typeof all === 'object' ? all as Record<string, unknown> : {}
  } catch {
    return {}
  }
}

/** La partie gardée, telle quelle, et son édition. L'enquête n'a pas besoin d'être là. */
export function savedGame(c: Entry): { game: Session; version: number } | undefined {
  for (const key of [keyOf(c), OLD]) {
    const game = readJson(key) as Session | null
    const head = typeof game?.code === 'string' ? headOf(game.code) : undefined
    if (game && head?.id === c.id) return { game, version: head.version }
  }
  return undefined
}
export const started = (c: Entry): boolean => savedGame(c)?.version === c.version
/** Une partie d'une ancienne édition : elle ne peut plus continuer. */
export const outdated = (c: Entry): boolean => { const x = savedGame(c); return x !== undefined && x.version !== c.version }
export function saveGame(c: Entry, game: Session): void { writeJson(keyOf(c), game) }

const EDITIONS = 'bastiac.editions'
const editions = (): Record<string, unknown> => { const all = readJson(EDITIONS); return all && typeof all === 'object' ? all as Record<string, unknown> : {} }
/** L'enquête a changé depuis que ce joueur l'a ouverte. */
export function edited(c: Entry): boolean {
  const known = editions()[c.id] ?? savedGame(c)?.version
  return typeof known === 'number' && known < c.version
}
export const markEdition = (c: Entry): void => writeJson(EDITIONS, { ...editions(), [c.id]: c.version })

/** Une sauvegarde abîmée, ou d'une autre version, ne vaut rien. */
export function load(c: Case): Session | undefined {
  return read(c, keyOf(c)) ?? read(c, OLD)
}

function read(c: Case, key: string): Session | undefined {
  try {
    const s = JSON.parse(localStorage.getItem(key) ?? 'null') as Session | null
    return s && isWhole(c, s) ? s : undefined
  } catch {
    return undefined
  }
}

export function isWhole(c: Case, s: Session): boolean {
  if (typeof s.code !== 'string' || !parseCode(c, s.code)) return false
  if (![s.pile, s.second, s.board, s.archive, s.tried, s.found].every((x) => Array.isArray(x) && x.every((y) => typeof y === 'string'))) return false
  if (!Number.isInteger(s.credibility) || s.credibility < 0 || s.credibility > CREDIBILITY || s.over !== (s.credibility === 0)) return false
  if (!Number.isInteger(s.later) || s.later < 0 || s.later > LATER) return false
  const cards = cardsOf(c, s)
  if ((s.leads !== undefined) !== (c.leads !== undefined)) return false
  if (s.leads && !(Array.isArray(s.leads) && new Set(s.leads).size === s.leads.length && s.leads.every((id) => c.leads!.list.some((x) => x.id === id)))) return false
  // Les cartes des pistes laissées de côté ne sont nulle part.
  const away = new Set(leadsLeft(c, s).flatMap((x) => x.cards))
  const held = [...poem(c), ...s.pile, ...s.second, ...s.board, ...s.archive]
  // Chaque carte est à un seul endroit, les vers sur leur page. Seul un aveu peut manquer.
  return new Set(held).size === held.length && held.every((id) => cards.has(id) && !away.has(id))
    && [...cards.values()].every((card) => card.pile === 'aveu' || away.has(card.id) || held.includes(card.id))
}

/** La dernière solution tirée, pour ne pas la resservir aussitôt. */
const LAST = 'bastiac.derniere'
const lasts = (): Record<string, unknown> => {
  const all = readJson(LAST)
  return all && typeof all === 'object' ? all as Record<string, unknown> : {}
}
export const lastOf = (c: Case): string | undefined => typeof lasts()[c.id] === 'string' ? lasts()[c.id] as string : undefined
export const rememberLast = (c: Case, intrigue: string): void => writeJson(LAST, { ...lasts(), [c.id]: intrigue })

// ---------- Étagère, notes et idées ----------

export const SHELF = 'bastiac.etagere'
export const STARS = 'bastiac.etoiles'
export const IDEAS = 'bastiac.idees'
export const SENT = 'bastiac.envoyees'
export const WHY = 'bastiac.avis'

export function readJson(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') } catch { return null }
}
/** Faux si ce navigateur refuse de garder quoi que ce soit. */
export const remembers = ((): boolean => {
  try { localStorage.setItem('bastiac.memoire', '1'); localStorage.removeItem('bastiac.memoire'); return true } catch { return false }
})

export function writeJson(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Navigation privée. */ }
}

/** Vide au premier lancement : chacun choisit. Avant tout choix, seules les enquêtes déjà jouées y sont. */
export function onShelf<T extends Entry>(cases: T[]): T[] {
  const ids = readJson(SHELF)
  return Array.isArray(ids) ? cases.filter((c) => ids.includes(c.id)) : cases.filter((c) => started(c) || solved(c).length > 0)
}

export function putOnShelf(cases: Entry[], c: Entry, here: boolean): void {
  const ids = onShelf(cases).map((x) => x.id).filter((id) => id !== c.id)
  writeJson(SHELF, here ? [...ids, c.id] : ids)
}

const SEEN = 'bastiac.vues'
/** Les enquêtes arrivées depuis la dernière visite du catalogue. Au premier lancement, rien n'est « nouveau ». */
export function newCases<T extends Entry>(cases: T[]): T[] {
  const seen = readJson(SEEN)
  if (Array.isArray(seen)) return cases.filter((c) => !seen.includes(c.id))
  markSeen(cases)
  return []
}
/** Celles qu'on annonce : une affaire déjà jouée n'est pas nouvelle. */
export const unread = <T extends Entry>(cases: T[]): T[] => newCases(cases).filter((c) => solved(c).length === 0 && !started(c))
export function markSeen(cases: Entry[]): void {
  const seen = readJson(SEEN)
  writeJson(SEEN, [...new Set([...(Array.isArray(seen) ? seen : []), ...cases.map((c) => c.id)])])
}

const allStars = (): Record<string, unknown> => {
  const all = readJson(STARS)
  return all && typeof all === 'object' ? all as Record<string, unknown> : {}
}
/** De 1 à 5. Zéro : pas de note. */
export function readStars(key: string): number {
  const n = allStars()[key]
  return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 5 ? n : 0
}
export function writeStars(key: string, n: number): void {
  const { [key]: _, ...others } = allStars()
  writeJson(STARS, n === 0 ? others : { ...others, [key]: n })
}

/** Pourquoi cette note. */
export const readWhy = (key: string): string[] => cleanReasons(key, (readJson(WHY) as Record<string, unknown> | null)?.[key])
export function writeWhy(key: string, why: string[]): void {
  const { [key]: _, ...others } = (readJson(WHY) ?? {}) as Record<string, unknown>
  writeJson(WHY, why.length === 0 ? others : { ...others, [key]: why })
}

export type MyIdea = Idea & {
  id: string
  /** L'idée publiée qu'elle complète. */
  from?: string
  /** Le numéro d'envoi, puis le jour où elle est partie. */
  token?: string
  sent?: string
}
export const isIdea = (x: unknown): x is MyIdea => !!x && ['id', ...NAMES].every((name) => typeof (x as Record<string, unknown>)[name] === 'string')
export function readIdeas(): MyIdea[] {
  const all = readJson(IDEAS)
  return Array.isArray(all) ? all.filter(isIdea) : []
}
export const writeIdeas = (ideas: MyIdea[]): void => writeJson(IDEAS, ideas)
