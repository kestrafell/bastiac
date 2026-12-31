// SPDX-License-Identifier: GPL-3.0-or-later
import { beforeEach, expect, test, vi } from 'vitest'
import { archive, start } from '../engine/rules/session'
import { forget, load, save } from '../engine/ui/save'
import { seeded, smallCase as c } from './small-case'

const s = archive(start(c, { intrigue: 'i0', liars: ['s1', 's2'] }, seeded(1))).state
let store: Map<string, string>
beforeEach(() => {
  store = new Map()
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) })
})

test('aller et retour', () => {
  save(c, s)
  expect([...store.keys()]).toEqual(['bastiac.partie.petite'])
  expect(load(c)).toEqual(s)
  forget(c)
  expect(load(c)).toBeUndefined()
})
test.each([
  ['texte illisible', '{'], ['null', 'null'], ['autre chose', '[]'],
  ['code inconnu', JSON.stringify({ ...s, code: 'abc' })],
  ['carte inconnue', JSON.stringify({ ...s, pile: [...s.pile, 'zzz'] })],
  ['carte en double', JSON.stringify({ ...s, board: [s.pile[0]] })],
  ['carte perdue', JSON.stringify({ ...s, pile: s.pile.slice(1) })],
  ['trop de « plus tard »', JSON.stringify({ ...s, later: 4 })],
  ['crédibilité absurde', JSON.stringify({ ...s, credibility: 'x' })],
])('%s : partie neuve, sans erreur', (_, text) => {
  store.set('bastiac.partie.petite', text)
  expect(load(c)).toBeUndefined()
})
test('chaque enquête garde sa partie, et l’ancienne clé se lit encore', () => {
  store.set('bastiac.partie', JSON.stringify(s))
  expect(load(c)).toEqual(s)
  expect(load({ ...c, id: 'autre' })).toBeUndefined()
  forget({ ...c, id: 'autre' })
  expect(load(c)).toEqual(s)
  forget(c)
  expect(store.size).toBe(0)
})
test('stockage refusé', () => {
  const refuse = () => { throw new Error('refusé') }
  vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse, removeItem: refuse })
  expect(() => { save(c, s); forget(c) }).not.toThrow()
  expect(load(c)).toBeUndefined()
})
