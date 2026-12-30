import { expect, test } from 'vitest'
import { faute as c } from '../minis/faute/case'
import { clash } from '../engine/rules/clash'
import { allParties, deal, intrigueOf } from '../engine/rules/party'
import { canAccuse, confront, contradictionOf, pairKey, pin, archive, start, type Session } from '../engine/rules/session'
import { judge, truthOf } from '../engine/rules/verdict'

const [party] = allParties(c)
const cards = deal(c, party)

test('une seule partie, quatorze cartes, dans l’ordre écrit', () => {
  expect(allParties(c)).toHaveLength(1)
  const s = start(c, party, Math.random)
  expect([...s.pile, ...s.second]).toEqual(c.cards.filter((x) => x.pile !== 'aveu').map((x) => x.id))
  expect(s.pile.length + s.second.length).toBe(14)
})
test('ce qui se contredit est déclaré, et rien d’autre', () => {
  const real = cards.flatMap((a, i) => cards.slice(i + 1).filter((b) => clash(a, b) === 'oui').map((b) => pairKey(a.id, b.id)))
  expect(real.sort()).toEqual(c.contradictions.map(({ cards: [a, b] }) => pairKey(a, b)).sort())
  for (const { cards: pair } of c.contradictions) expect(pair.every((id) => { const x = cards.find((y) => y.id === id)!; return x.kind === 'constat' || x.sure })).toBe(false)
})
test('une preuve pour chaque question, et des textes courts', () => {
  expect(c.contradictions.flatMap((x) => x.proves ?? []).sort()).toEqual(['comment', 'pourquoi', 'qui'])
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
  expect([s.credibility, canAccuse(s), s.found.length]).toEqual([9, true, 7])
  const { verdict, proven, missed } = judge(c, s, truthOf(c, party))
  expect([verdict, proven, missed]).toEqual(['resolue', ['qui', 'comment', 'pourquoi'], []])
})
test('des cartes vraies ont l’air de s’opposer, et chaque erreur coûte', () => {
  // Le maître dormait, et la lumière n’était pas la sienne. L’enveloppe était bien collée, le matin.
  for (const [a, b] of [['temoin-raoul', 'dit-armand'], ['rabat', 'dit-octave'], ['lettre', 'dit-raoul']]) {
    const s: Session = { ...start(c, party, Math.random), pile: [a, 'cahier'], second: [], board: [b] }
    expect([a, confront(c, s, a, b).result]).toEqual([a, 'faux'])
  }
})
