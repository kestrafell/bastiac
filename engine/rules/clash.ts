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

export const clash = (a: ShownCard, b: ShownCard): 'oui' | 'non' =>
  a.facts.some((x) => b.facts.some((y) => contradicts(x, y))) ? 'oui' : 'non'

/** Ces deux cartes se contrediraient si elles parlaient du même moment. */
export const otherTime = (a: ShownCard, b: ShownCard): boolean =>
  clash(a, b) === 'non' && a.facts.some((x) => b.facts.some((y) => x.key === y.key && x.value !== y.value))
