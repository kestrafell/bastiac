// SPDX-License-Identifier: GPL-3.0-or-later
import { allParties } from '../engine/rules/party'
import type { Case } from '../engine/rules/types'
import type { Verdict } from '../engine/rules/verdict'
import { play, type Skill } from './players'
import { seeded } from './small-case'

/** La part de chaque résultat, sur toutes les parties. */
export function measure(c: Case, skill: Skill, each: number, seed = 1): Record<Verdict, number> {
  const rng = seeded(seed)
  const counts: Record<Verdict, number> = { resolue: 0, intuition: 0, fragile: 0, erreur: 0 }
  const parties = allParties(c)
  for (const p of parties) for (let i = 0; i < each; i++) counts[play(c, p, skill, rng)]++
  for (const key of Object.keys(counts) as Verdict[]) counts[key] /= parties.length * each
  return counts
}
