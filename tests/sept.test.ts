import { isWhole } from '../engine/ui/save'
import { expect, test } from 'vitest'
import { sept as c } from '../minis/sept/case'
import { clash } from '../engine/rules/clash'
import { allParties, deal, intrigueOf } from '../engine/rules/party'
import { canAccuse, confront, contradictionOf, pairKey, pin, archive, poem, start, type Session } from '../engine/rules/session'
import { judge, truthOf } from '../engine/rules/verdict'

const [party] = allParties(c)
const cards = deal(c, party)

test('une seule partie, treize cartes, dans l’ordre écrit', () => {
  expect(allParties(c)).toHaveLength(1)
  const s = start(c, party, Math.random)
  expect([...s.pile, ...s.second]).toEqual(c.cards.filter((x) => (x.pile === 1 || x.pile === 2)).map((x) => x.id))
  expect(s.pile.length + s.second.length).toBe(13)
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
    const other = [...s.board, ...poem(c)].find((id) => clash(cards.find((x) => x.id === id)!, cards.find((x) => x.id === top)!) === 'oui' && !s.found.includes(pairKey(id, top)))
    // On range seulement ce qui ne contredit jamais rien.
    s = (other ? confront(c, s, top, other) : c.contradictions.some((x) => x.cards.includes(top)) ? pin(s) : archive(s)).state
    if (other) expect(contradictionOf(c, top, other)).toBeDefined()
  }
  expect([s.credibility, canAccuse(s), s.found.length]).toEqual([9, true, 8])
  const { verdict, proven, missed } = judge(c, s, truthOf(c, party))
  expect([verdict, proven, missed]).toEqual(['resolue', ['qui', 'comment', 'pourquoi'], []])
})
const at = (top: string, board: string[] = []): Session => ({ ...start(c, party, Math.random), pile: [top, 'page'], second: [], board })
test('un vers se confronte sans être épinglé, et ne quitte jamais la page', () => {
  expect(poem(c)).toHaveLength(7)
  const { state, result } = confront(c, at('dit-leonce'), 'dit-leonce', 'v4')
  expect([result, state.pile[0], state.archive]).toEqual(['juste', 'aveu-leonce', ['dit-leonce']])
  // Aussi depuis le tableau, dans un sens comme dans l'autre.
  expect(confront(c, at('cave', ['aveu-mathilde']), 'v4', 'aveu-mathilde').result).toBe('juste')
  expect(confront(c, at('dit-leonce'), 'dit-leonce', 'v1').result).toBe('faux')
})
test('le bord du poème : il manque une lettre, et l’épreuve la rend', () => {
  const first = (n: number): string => cards.find((x) => x.id === `v${n}`)!.text[0]
  const read = [1, 2, 3, 4, 5, 6, 7].map(first)
  expect(read.join('')).toBe('ROSMLIE')
  read[3] = /« (\p{L})/u.exec(cards.find((x) => x.id === 'epreuve')!.text)![1]
  expect(cards.find((x) => x.id === 'cave')!.text.toUpperCase()).toContain(read.join(''))
})
test('une partie commencée se reprend : les vers ne sont dans aucune pile', () => {
  expect(isWhole(c, start(c, party, Math.random))).toBe(true)
  expect(isWhole(c, { ...start(c, party, Math.random), archive: ['v1'] })).toBe(false)
})
