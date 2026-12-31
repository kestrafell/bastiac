// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import type { Card, Case } from '../engine/rules/types'
import { checkCase } from '../tools/case-linter/check'
import { smallCase } from './small-case'

const broken = (change: (c: Case) => void): Case => {
  const copy = structuredClone(smallCase)
  change(copy)
  return copy
}
const find = (c: Case, id: string): Card => c.cards.find((card) => card.id === id)!

test('l’enquête abstraite passe', () => expect(checkCase(smallCase)).toEqual([]))

test.each<[number, string, (c: Case) => void]>([
  [1, 'contradiction calculée mais non déclarée', (c) => { c.contradictions.splice(0, 1) }],
  [1, 'contradiction déclarée mais jamais calculée', (c) => { c.contradictions.push({ cards: ['d0', 'd1'], type: 'motif', explain: 'x' }) }],
  [2, 'deux constats se contredisent', (c) => { find(c, 'cm0').versions[0].facts.push({ key: 'w0', value: 'z' }) }],
  [2, 'un témoignage contredit un constat', (c) => { find(c, 'd0').sure = true }],
  [10, 'un tirage qui n’existe pas', (c) => { find(c, 'd0').versions[0].when = { tirage: [1] } }],
  [3, 'deux versions à la fois', (c) => { find(c, 'f0').versions[1].when = undefined }],
  [4, 'aveu jamais ouvert', (c) => { c.contradictions.forEach((x) => { delete x.opens }) }],
  [5, 'axe sans preuve', (c) => { c.contradictions.filter((x) => x.proves === 'comment').forEach((x) => { delete x.proves }) }],
  [6, 'suspect jamais coupable', (c) => { c.intrigues = c.intrigues.filter((i) => i.culprit !== 's4') }],
  [7, 'une carte trahit le coupable', (c) => { find(c, 'r0').versions = [{ id: 'z', when: { roles: { s0: ['coupable'] } }, text: 'z', facts: [{ key: 'b0', value: 'y' }] }] }],
  [8, 'méthode à un seul coupable', (c) => { c.intrigues[5].method = 'm0' }],
  [9, 'preuve qui vaut pour deux réponses', (c) => { c.contradictions.find((x) => x.opens === 'v0')!.proves = 'qui' }],
  [10, 'texte trop long', (c) => { find(c, 'd0').versions[0].text = 'a'.repeat(201) }],
  [10, 'texte vide', (c) => { find(c, 'd0').versions[0].text = ' ' }],
  [10, 'identifiant en double', (c) => { find(c, 'd1').id = 'd0' }],
  [10, 'suspect sans présentation', (c) => { c.suspects[0].who = '' }],
  [10, 'enquête sans résumé', (c) => { c.summary = '' }],
  [10, 'colophon sans nom', (c) => { c.colophon.credits = [] }],
  [10, 'colophon sans date', (c) => { c.colophon.date = '' }],
  [10, 'lien de colophon douteux', (c) => { c.colophon.credits[0].names[0].link = 'javascript:alert(1)' }],
  [10, 'carte inconnue', (c) => { c.contradictions[0].opens = 'nulle-part' }],
  [10, 'heures à l’envers', (c) => { find(c, 'd0').versions[0].facts[0].to = '22:00' }],
])('règle %i : %s', (rule, _, change) => {
  const problems = checkCase(broken(change))
  expect(problems.map((p) => p.rule)).toContain(rule)
  for (const p of problems) expect(p.message.length).toBeGreaterThan(20)
})
