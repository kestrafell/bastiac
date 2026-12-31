// SPDX-License-Identifier: GPL-3.0-or-later
import type { Entry } from './types'

/** Sans accents ni majuscules : « peniche » trouve « péniche ». */
const plain = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/œ/gi, 'oe').replace(/’/g, '\'').toLowerCase()

/** Les enquêtes qui contiennent tous les mots cherchés. Ni les cartes ni les solutions ne sont lues. */
export function searchCases<T extends Entry>(cases: T[], query: string): T[] {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return cases.filter((c) => {
    const text = plain([c.title, c.summary, c.intro, ...c.suspects.map((x) => `${x.name} ${x.who}`), ...c.colophon.credits.flatMap((x) => x.names.map((y) => y.name))].join(' '))
    return words.every((word) => text.includes(word))
  })
}
