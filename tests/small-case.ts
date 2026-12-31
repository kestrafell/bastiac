// SPDX-License-Identifier: GPL-3.0-or-later
import type { Case } from '../engine/rules/types'

const range = [0, 1, 2]
const others = (letter: string, n: number) => range.filter((i) => i !== n).map((i) => letter + i)

/** Une enquête abstraite, pour essayer les règles. */
export const smallCase: Case = {
  id: 'petite', version: 1, title: 'Petite', summary: 'Nulle part', intro: 'Pour les tests.', liars: 2,
  colophon: { credits: [{ role: 'Textes', names: [{ name: 'Personne', link: 'https://example.org/' }] }], making: 'Rien.', date: 'décembre 2026' },
  suspects: [0, 1, 2, 3, 4].map((i) => ({ id: `s${i}`, name: `Suspect ${i}`, who: 'Personne' })),
  methods: range.map((i) => ({ id: `m${i}`, name: `Méthode ${i}` })),
  motives: range.map((i) => ({ id: `w${i}`, name: `Mobile ${i}` })),
  cards: [
    ...[0, 1, 2, 3, 4].flatMap((i): Case['cards'] => {
      const s = `s${i}`
      return [
        { id: `d${i}`, kind: 'dit', title: 'Déclaration', speaker: s, pile: 1, versions: [{ id: 'u', text: 'dit', facts: [{ key: `a${i}`, value: 'x', from: '23:00', to: '23:10' }] }] },
        { id: `f${i}`, kind: 'constat', title: 'Constat', pile: i < 3 ? 1 : 2, versions: [
          { id: 'ok', when: { roles: { [s]: ['honnete'] } }, text: 'colle', facts: [{ key: `a${i}`, value: 'x' }] },
          { id: 'non', when: { roles: { [s]: ['menteur', 'coupable'] } }, text: 'cloche', facts: [{ key: `a${i}`, value: 'y' }] }] },
        { id: `v${i}`, kind: 'dit', title: 'Aveu', speaker: s, pile: 'aveu', versions: [{ id: 'u', when: { roles: { [s]: ['menteur', 'coupable'] } }, text: 'avoue', facts: [{ key: `b${i}`, value: 'x' }] }] },
        { id: `r${i}`, kind: 'constat', title: 'Trace', pile: 2, versions: [
          { id: 'ferme', when: { roles: { [s]: ['honnete', 'coupable'] } }, text: 'fermé', facts: [{ key: `b${i}`, value: 'y' }] },
          { id: 'ouvert', when: { roles: { [s]: ['menteur'] } }, text: 'ouvert', facts: [{ key: `b${i}`, value: 'x' }] }] },
      ]
    }),
    ...range.flatMap((i): Case['cards'] => (['methode', 'mobile'] as const).flatMap((axis): Case['cards'] => {
      const l = axis === 'methode' ? 'm' : 'w'
      return [
        { id: `e${l}${i}`, kind: 'dit', title: 'Écrit', pile: 1, versions: [{ id: 'u', text: 'écrit', facts: [{ key: `${l}${i}`, value: 'x' }] }] },
        { id: `c${l}${i}`, kind: 'constat', title: 'Trace', pile: 2, versions: [
          { id: 'ok', when: { [axis]: others(l, i) }, text: 'colle', facts: [{ key: `${l}${i}`, value: 'x' }] },
          { id: 'non', when: { [axis]: [`${l}${i}`] }, text: 'cloche', facts: [{ key: `${l}${i}`, value: 'y' }] }] },
      ]
    })),
  ],
  contradictions: [
    ...[0, 1, 2, 3, 4].flatMap((i): Case['contradictions'] => [
      { cards: [`d${i}`, `f${i}`], type: 'chronologique', explain: 'Il ment.', opens: `v${i}` },
      { cards: [`v${i}`, `r${i}`], type: 'spatiale', explain: 'Il ment encore.', proves: 'qui' }]),
    ...range.flatMap((i): Case['contradictions'] => [
      { cards: [`em${i}`, `cm${i}`], type: 'spatiale', explain: 'Ainsi.', proves: 'comment' },
      { cards: [`ew${i}`, `cw${i}`], type: 'motif', explain: 'Pour ça.', proves: 'pourquoi' }]),
  ],
  intrigues: [['s0', 'm0', 'w0'], ['s1', 'm0', 'w1'], ['s2', 'm1', 'w0'], ['s3', 'm1', 'w2'], ['s4', 'm2', 'w2'], ['s0', 'm2', 'w1']]
    .map(([culprit, method, motive], i) => ({ id: `i${i}`, culprit, method, motive, story: 'Fin.' })),
}

/** Un hasard qu'on peut refaire. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}
