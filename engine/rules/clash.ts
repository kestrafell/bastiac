// SPDX-License-Identifier: GPL-3.0-or-later
import type { Fact, ShownCard } from './types'

/** « 24:30 » vient après « 23:50 ». */
export function minutes(time: string): number {
  const [hours, mins] = time.split(':').map(Number)
  return hours * 60 + mins
}

const from = (f: Fact): number => (f.from === undefined ? -Infinity : minutes(f.from))
const to = (f: Fact): number => (f.to === undefined ? Infinity : minutes(f.to))

const contradicts = (a: Fact, b: Fact): boolean =>
  a.key === b.key && a.value !== b.value && from(a) < to(b) && from(b) < to(a)

/** Sans `seen`, tous les détails comptent comme observés. */
export function clash(a: ShownCard, b: ShownCard, seen?: ReadonlySet<string>): 'oui' | 'non' | 'observer' {
  const visible = (card: ShownCard, fact: Fact): boolean => !fact.needsDetail || !seen || seen.has(card.id)
  let hidden = false
  for (const x of a.facts) {
    for (const y of b.facts) {
      if (!contradicts(x, y)) continue
      if (visible(a, x) && visible(b, y)) return 'oui'
      hidden = true
    }
  }
  return hidden ? 'observer' : 'non'
}
