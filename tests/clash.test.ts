import { expect, test } from 'vitest'
import { clash } from '../engine/rules/clash'
import type { Fact, ShownCard } from '../engine/rules/types'

const card = (id: string, ...facts: Fact[]): ShownCard => ({ id, kind: 'dit', title: id, pile: 1, version: 'u', text: id, facts })
const fact = (value: string, from?: string, to?: string): Fact => ({ key: 'porte', value, from, to })

test.each([
  ['heures qui se recouvrent', fact('a', '22:00', '23:00'), fact('b', '22:30', '23:30'), 'oui'],
  ['même valeur', fact('a', '22:00', '23:00'), fact('a', '22:30', '23:30'), 'non'],
  ['heures disjointes', fact('a', '22:00', '22:30'), fact('b', '23:00', '23:30'), 'non'],
  ['heures qui se touchent', fact('a', '22:00', '22:40'), fact('b', '22:40', '23:00'), 'non'],
  ['sans heure', fact('a'), fact('b', '22:40', '23:00'), 'oui'],
  ['après minuit', fact('a', '23:50', '24:40'), fact('b', '24:30', '25:00'), 'oui'],
  ['minuit n’est pas le début de la soirée', fact('a', '22:00', '23:50'), fact('b', '24:30', '25:00'), 'non'],
])('%s', (_, a, b, expected) => {
  expect(clash(card('a', a), card('b', b))).toBe(expected)
  expect(clash(card('b', b), card('a', a))).toBe(expected)
})
test('un détail non observé', () => {
  const hidden = card('a', { ...fact('a'), needsDetail: true })
  expect(clash(hidden, card('b', fact('b')), new Set())).toBe('observer')
  expect(clash(hidden, card('b', fact('b')), new Set(['a']))).toBe('oui')
  expect(clash(hidden, card('b', fact('b')))).toBe('oui')
})
test('une clé différente ne dit rien', () => {
  expect(clash(card('a', fact('a')), card('b', { key: 'volet', value: 'b' }))).toBe('non')
})
