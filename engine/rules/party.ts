// SPDX-License-Identifier: GPL-3.0-or-later
import type { Card, CardVersion, Case, Intrigue, Party, Role, ShownCard } from './types'

/** Tous les choix de `count` éléments, dans l'ordre de la liste. */
function choices<T>(list: readonly T[], count: number): T[][] {
  if (count === 0) return [[]]
  return list.flatMap((first, i) => choices(list.slice(i + 1), count - 1).map((rest) => [first, ...rest]))
}

const pick = <T>(list: readonly T[], rng: () => number): T => list[Math.min(Math.floor(rng() * list.length), list.length - 1)]

const innocents = (c: Case, { culprit }: Intrigue): string[] => c.suspects.map((s) => s.id).filter((id) => id !== culprit)

/** Qui peut mentir en étant innocent, dans cette intrigue. */
const lies = (c: Case, i: Intrigue): string[][] => i.liars ? [i.liars] : choices(innocents(c, i), c.liars)

export const intrigueOf = (c: Case, p: Party): Intrigue => c.intrigues.find((i) => i.id === p.intrigue)!

export const allParties = (c: Case): Party[] =>
  c.intrigues.flatMap((i) => lies(c, i).flatMap((liars): Party[] =>
    c.draws === undefined ? [{ intrigue: i.id, liars }] : Array.from({ length: c.draws }, (_, draw) => ({ intrigue: i.id, liars, draw }))))

/**
 * Le coupable d'abord, puis son intrigue : un suspect qui a deux intrigues n'est pas coupable plus souvent.
 * `last` : l'intrigue de la partie d'avant. Elle ne revient jamais deux fois de suite.
 */
export function drawParty(c: Case, rng: () => number, last?: string): Party {
  const culprits = c.suspects.map((s) => s.id).filter((id) => c.intrigues.some((i) => i.culprit === id))
  const culprit = pick(culprits, rng)
  const intrigue = pick(c.intrigues.filter((i) => i.culprit === culprit), rng)
  if (intrigue.id === last && c.intrigues.length > 1) return drawParty(c, rng, last)
  const party: Party = { intrigue: intrigue.id, liars: pick(lies(c, intrigue), rng) }
  return c.draws === undefined ? party : { ...party, draw: Math.min(Math.floor(rng() * c.draws), c.draws - 1) }
}

export function roleOf(c: Case, p: Party, suspect: string): Role {
  if (intrigueOf(c, p).culprit === suspect) return 'coupable'
  if (!p.liars.includes(suspect)) return 'honnete'
  return c.twice && p.liars[(p.draw ?? 0) % p.liars.length] === suspect ? 'double' : 'menteur'
}

/** Les versions de cette carte qui valent dans cette partie. Le contrôleur vérifie qu'il y en a une au plus. */
export function versionsIn(c: Case, p: Party, card: Card): CardVersion[] {
  const { method, motive } = intrigueOf(c, p)
  return card.versions.filter(({ when = {} }) =>
    Object.entries(when.roles ?? {}).every(([suspect, roles]) => roles.includes(roleOf(c, p, suspect)))
    && (when.methode?.includes(method) ?? true)
    && (when.mobile?.includes(motive) ?? true)
    && (when.tirage?.includes(p.draw ?? 0) ?? true))
}

export const deal = (c: Case, p: Party): ShownCard[] => c.cards.flatMap((card) => {
  const [version] = versionsIn(c, p, card)
  if (!version) return []
  const { id, kind, title, speaker, sure, pile } = card
  return [{ id, kind, title, speaker, ...(sure && { sure }), pile, version: version.id, text: version.text, detail: version.detail, facts: version.facts }]
})

// Le code d'une partie nomme ce qu'il contient, pour survivre aux ajouts. Il est brouillé, pas chiffré.

function checksum(text: string): number {
  let h = 0x811c9dc5
  for (const char of text) h = Math.imul(h ^ char.codePointAt(0)!, 0x01000193) >>> 0
  return (h ^ (h >>> 16)) & 0xffff
}

function scramble(bytes: number[], key: number): number[] {
  let state = key + 1
  return bytes.map((byte) => {
    state = (Math.imul(state, 48271) + 11) >>> 0
    return byte ^ ((state >>> 8) & 0xff)
  })
}

const written = (c: Case, p: Party): string => [c.id, c.version, p.intrigue, [...p.liars].sort().join('.'), ...(p.draw === undefined ? [] : [p.draw])].join('|')

export function partyCode(c: Case, p: Party): string {
  const text = written(c, p)
  const key = checksum(text)
  const bytes = [key >> 8, key & 0xff, ...scramble([...text].map((char) => char.charCodeAt(0)), key)]
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Le texte d'un code, s'il est entier. */
function readText(code: string): string | undefined {
  let bytes: number[]
  try {
    bytes = [...atob(code.replace(/-/g, '+').replace(/_/g, '/'))].map((char) => char.charCodeAt(0))
  } catch {
    return undefined
  }
  if (bytes.length < 3) return undefined
  const key = (bytes[0] << 8) | bytes[1]
  const text = String.fromCharCode(...scramble(bytes.slice(2), key))
  return checksum(text) === key ? text : undefined
}

/** De quelle enquête vient ce code, et de quelle édition. */
export function headOf(code: string): { id: string; version: number } | undefined {
  const [id, version] = readText(code)?.split('|') ?? []
  return version === undefined ? undefined : { id, version: Number(version) }
}

export function parseCode(c: Case, code: string): Party | undefined {
  const text = readText(code)
  // On compare à ce qui existe, plutôt que de croire le code.
  return text === undefined ? undefined : allParties(c).find((p) => written(c, p) === text && partyCode(c, p) === code)
}
