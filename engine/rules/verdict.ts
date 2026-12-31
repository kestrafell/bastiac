// SPDX-License-Identifier: GPL-3.0-or-later
import { clash } from './clash'
import { deal, intrigueOf, parseCode } from './party'
import { contradictionOf, dropped, pairKey, type Session } from './session'
import type { Axis, Case, Contradiction, Party } from './types'

export interface Answer { qui: string; comment: string; pourquoi: string }
export type Verdict = 'resolue' | 'intuition' | 'fragile' | 'erreur'
export const AXES: readonly Axis[] = ['qui', 'comment', 'pourquoi']
/** Les questions que pose cette enquête. */
export const axesOf = (c: Case): readonly Axis[] =>
  AXES.filter((x) => x === 'qui' || (x === 'comment' ? c.methods : c.motives).length > 0)

/** Les paires qui se contredisent dans une partie, par leur clé. */
export function clashesIn(c: Case, p: Party): string[] {
  const cards = deal(c, p)
  return cards.flatMap((a, i) => cards.slice(i + 1).filter((b) => clash(a, b) === 'oui').map((b) => pairKey(a.id, b.id)))
}

export const truthOf = (c: Case, p: Party): Answer => {
  const { culprit, method, motive } = intrigueOf(c, p)
  return { qui: culprit, comment: method, pourquoi: motive }
}

export function judge(c: Case, s: Session, answer: Answer): { verdict: Verdict; proven: Axis[]; missed: Contradiction[] } {
  const party = parseCode(c, s.code)!
  const truth = truthOf(c, party)
  const of = (key: string): Contradiction[] => {
    const [a, b] = key.split('|')
    const known = contradictionOf(c, a, b)
    return known ? [known] : []
  }
  const found = s.found.flatMap(of)
  const axes = axesOf(c)
  const proven = axes.filter((axis) => found.some((x) => x.proves === axis))
  // Une déclaration peut tomber de deux façons : une seule suffit.
  const missed = clashesIn(c, party).filter((key) => !s.found.includes(key)).flatMap(of)
    .filter(({ cards, clears }) => clears === undefined && !cards.some((id) => dropped(c, s, id)))
  const wrong = axes.filter((axis) => answer[axis] !== truth[axis])
  const verdict = wrong.includes('qui') ? 'erreur' : wrong.length > 0 ? 'fragile'
    : proven.length === axes.length ? 'resolue' : 'intuition'
  return { verdict, proven, missed }
}
