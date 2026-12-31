// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { galette as c } from '../minis/galette/case'
import { clash } from '../engine/rules/clash'
import { allParties, deal, intrigueOf } from '../engine/rules/party'
import { canAccuse, confront, contradictionOf, finished, pairKey, pin, archive, start, type Session } from '../engine/rules/session'
import { judge, truthOf } from '../engine/rules/verdict'

const [party] = allParties(c)
const cards = deal(c, party)

test('une seule partie, une dizaine de cartes, dans l’ordre écrit', () => {
  expect(allParties(c)).toHaveLength(1)
  const s = start(c, party, Math.random)
  expect([...s.pile, ...s.second]).toEqual(c.cards.filter((x) => x.pile !== 'aveu').map((x) => x.id))
  expect(s.pile.length + s.second.length).toBe(11)
})
test('ce qui se contredit est déclaré, et rien d’autre', () => {
  const real = cards.flatMap((a, i) => cards.slice(i + 1).filter((b) => clash(a, b) === 'oui').map((b) => pairKey(a.id, b.id)))
  expect(real.sort()).toEqual(c.contradictions.map(({ cards: [a, b] }) => pairKey(a, b)).sort())
  for (const { cards: pair } of c.contradictions) expect(pair.every((id) => { const x = cards.find((y) => y.id === id)!; return x.kind === 'constat' || x.sure })).toBe(false)
})
test('une preuve pour chaque question, et des textes courts', () => {
  expect(c.contradictions.flatMap((x) => x.proves ?? []).sort()).toEqual(['pourquoi', 'qui'])
  for (const x of cards) expect([x.id, x.text.length <= 200]).toEqual([x.id, true])
  for (const id of Object.keys(c.mini!.coach)) expect(cards.some((x) => x.id === id)).toBe(true)
  const { culprit, motive, liars } = intrigueOf(c, party)
  expect([culprit, ...liars!].every((id) => c.suspects.some((x) => x.id === id)) && c.motives.some((x) => x.id === motive)).toBe(true)
  expect(liars!.every((id) => c.suspects.find((x) => x.id === id)!.secret)).toBe(true)
})
test('le tableau de six places suffit pour tout trouver sans payer', () => {
  let s: Session = start(c, party, Math.random)
  for (let turn = 0; turn < 40 && s.pile.length > 0; turn++) {
    const [top] = s.pile
    const other = s.board.find((id) => clash(cards.find((x) => x.id === id)!, cards.find((x) => x.id === top)!) === 'oui' && !s.found.includes(pairKey(id, top)))
    // On range seulement ce qui ne contredit jamais rien.
    s = (other ? confront(c, s, top, other) : c.contradictions.some((x) => x.cards.includes(top)) ? pin(s) : archive(s)).state
    if (other) expect(contradictionOf(c, top, other)).toBeDefined()
  }
  expect([s.credibility, canAccuse(s), s.found.length]).toEqual([9, true, 5])
  const { verdict, proven, missed } = judge(c, s, truthOf(c, party))
  expect([verdict, proven, missed]).toEqual(['resolue', ['qui', 'pourquoi'], []])
})
test('un alibi reste au tableau tant qu’on ne l’a pas confronté : il confirme, il ne contredit plus', () => {
  const at = (pile: string[], board: string[]): Session => ({ ...start(c, party, Math.random), pile, second: [], board })
  const first = confront(c, at(['temoin-marius', 'boite'], ['dit-marius']), 'temoin-marius', 'dit-marius').state
  const s = { ...first, pile: ['poubelles'], board: ['aveu-marius', 'boite', 'dit-odette'] }
  expect(finished(c, s, 'boite')).toBe(false)
  expect(confront(c, s, 'poubelles', 'dit-odette').state.board).toEqual(['aveu-marius', 'boite'])
  // Confronté directement, il a servi.
  expect(confront(c, at(['boite', 'feve'], ['dit-marius']), 'boite', 'dit-marius').state.archive).toContain('boite')
})
