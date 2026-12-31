// SPDX-License-Identifier: GPL-3.0-or-later
import { parseCode } from './party'
import { cardsOf, contradictionOf, type Session } from './session'
import type { Case } from './types'

/** Ce que la machine pense de quelqu'un : elle croit sa déclaration, la sait fausse, croit sa nouvelle version, ou la sait fausse aussi. */
export type Belief = 'croit' | 'fausse' | 'verifie' | 'trompee'

/** Tout vient de ce que le joueur a trouvé et lu : la machine n'en sait pas plus que lui. */
export function beliefs(c: Case, s: Session): Record<string, Belief> {
  const out: Record<string, Belief> = Object.fromEntries(c.suspects.map(({ id }) => [id, 'croit']))
  for (const key of s.found) {
    const { cards, opens, proves } = contradictionOf(c, ...key.split('|') as [string, string])!
    const speaker = (id: string): string | undefined => cardsOf(c, s).get(id)?.speaker
    // La nouvelle version ne compte qu'une fois lue.
    if (opens) { if (out[speaker(opens)!] !== 'trompee') out[speaker(opens)!] = s.pile.includes(opens) ? 'fausse' : 'verifie' }
    else if (proves === 'qui') out[cards.map(speaker).find((x) => x !== undefined)!] = 'trompee'
  }
  return out
}

/** Le nom qu'elle donne maintenant, et ce qui l'a décidée. */
export function accused(c: Case, s: Session): { suspect: string; why: Belief } {
  const all = beliefs(c, s)
  const last = (b: Belief): string | undefined => c.suspects.map(({ id }) => id).find((id) => all[id] === b)
  for (const why of ['trompee', 'fausse'] as const) {
    const suspect = last(why)
    if (suspect !== undefined) return { suspect, why }
  }
  return { suspect: c.suspects[(parseCode(c, s.code)!.draw ?? 0) % c.suspects.length].id, why: 'croit' }
}
