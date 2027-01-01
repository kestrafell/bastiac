// SPDX-License-Identifier: GPL-3.0-or-later
import { clarte } from '../cases/clarte/case'
import { disque } from '../cases/disque/case'
import { ecluse } from '../cases/ecluse/case'
import { levant } from '../cases/levant/case'
import { manoir } from '../cases/manoir/case'
import { allParties, drawParty } from '../engine/rules/party'
import { playFully, type Played, type Skill } from './players'
import { seeded } from './small-case'

/** Des suppositions, à corriger avec de vrais joueurs. */
const PROFILES: Record<string, Skill> = {
  'Enfant qui découvre': { sees: 0.4, imagines: 0.35, strays: 0.01, recalls: 0.4, tries: false },
  'Débutant lent': { sees: 0.6, imagines: 0.2, strays: 0.004, recalls: 0.6, tries: true },
  'Prudent': { sees: 0.75, imagines: 0.04, strays: 0.0005, recalls: 0.9, tries: false },
  'Joueur moyen': { sees: 0.65, imagines: 0.18, strays: 0.003, recalls: 0.8, tries: true },
  'Tête brûlée': { sees: 0.7, imagines: 0.4, strays: 0.02, recalls: 0.3, tries: true },
  'Rapide et précis': { sees: 0.9, imagines: 0.06, strays: 0.001, recalls: 0.7, tries: true },
  'Expert': { sees: 0.98, imagines: 0.01, strays: 0, recalls: 1, tries: true },
}
const LIMIT = 100

/** `each` : combien de fois chaque profil joue chacune des parties. */
export function arene(each: number, id = 'manoir'): void {
  const c = [ecluse, levant, clarte, disque].find((x) => x.id === id) ?? manoir
  const pct = (n: number, all: number): string => `${Math.round(100 * n / all)} %`.padStart(6)
  const mean = (list: Played[], f: (x: Played) => number): string => (list.reduce((n, x) => n + f(x), 0) / list.length).toFixed(1).padStart(5)
  const byIntrigue: string[] = []
  console.log(`${' '.repeat(21)}résolue intuition fragile erreur | à sec  points  preuves  fausses  gestes | parties pour les ${c.intrigues.length} solutions (médiane)`)
  for (const [name, skill] of Object.entries(PROFILES)) {
    const rng = seeded(7)
    const all = allParties(c).flatMap((p) => Array.from({ length: each }, () => ({ p, x: playFully(c, p, skill, rng) })))
    const list = all.map(({ x }) => x)
    const share = (v: string): string => pct(list.filter((x) => x.verdict === v).length, list.length)
    // Le compteur de l'étagère : une solution compte quand les trois réponses sont justes.
    const runs = Array.from({ length: 150 }, () => {
      const found = new Set<string>()
      for (let n = 1; n <= LIMIT; n++) {
        const p = drawParty(c, rng)
        if (['resolue', 'intuition'].includes(playFully(c, p, skill, rng).verdict)) found.add(p.intrigue)
        if (found.size === c.intrigues.length) return n
      }
      return LIMIT + 1
    }).sort((a, b) => a - b)
    const middle = runs[runs.length >> 1]
    console.log(`${name.padEnd(20)} ${share('resolue')}  ${share('intuition')} ${share('fragile')} ${share('erreur')} | ${pct(list.filter((x) => x.session.over).length, list.length)} ${mean(list, (x) => x.session.credibility)}   ${mean(list, (x) => x.proven)}    ${mean(list, (x) => x.session.tried.length - x.session.found.length)}   ${mean(list, (x) => x.moves)}  | ${middle > LIMIT ? `plus de ${LIMIT}` : middle}`)
    byIntrigue.push(name.padEnd(20) + c.intrigues.map((i) => {
      const some = all.filter(({ p }) => p.intrigue === i.id)
      return pct(some.filter(({ x }) => x.verdict === 'resolue').length, some.length)
    }).join(' '))
  }
  // Des numéros, pour ne rien dévoiler.
  console.log(`\nAffaires résolues, solution par solution\n${' '.repeat(20)}${c.intrigues.map((_, i) => `n° ${i + 1}`.padStart(6)).join(' ')}\n${byIntrigue.join('\n')}`)
}
