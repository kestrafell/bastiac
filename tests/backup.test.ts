// SPDX-License-Identifier: GPL-3.0-or-later
import { beforeEach, expect, test, vi } from 'vitest'
import { start } from '../engine/rules/session'
import { allParties } from '../engine/rules/party'
import { backup, restore } from '../engine/ui/backup'
import { addSolved, load, onShelf, putOnShelf, readIdeas, readStars, save, solved, writeIdeas, writeStars } from '../engine/ui/save'
import { seeded, smallCase as c } from './small-case'

let store: Map<string, string>
const device = (): void => {
  store = new Map()
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) })
}
beforeEach(device)
const idea = (id: string, title: string) => ({ id, title, place: '', victim: '', suspects: '', lie: 'été ✎ 🦉' })
const encode = (x: unknown) => `BASTIAC1.${Buffer.from(JSON.stringify(x)).toString('base64url')}.`

test('un code s’ajoute à ce qui est là, et la partie en cours ici reste', () => {
  const [p, q] = allParties(c)
  save(c, start(c, p, seeded(1))); addSolved(c, c.intrigues[0].id); writeStars('enquete:petite', 4); writeIdeas([idea('a', 'Une')]); putOnShelf([c], c, false)
  const code = backup([c])
  device()
  const here = start(c, q, seeded(2))
  save(c, here); addSolved(c, c.intrigues[1].id); writeIdeas([idea('b', 'Deux')])
  expect(restore([c], code)).toBe('tout')
  expect(solved(c)).toEqual([c.intrigues[0].id, c.intrigues[1].id])
  expect([load(c), readStars('enquete:petite'), onShelf([c])]).toEqual([here, 4, []])
  expect(readIdeas().map((x) => x.lie)).toEqual(['été ✎ 🦉', 'été ✎ 🦉'])
  const once = JSON.stringify([...store])
  restore([c], code)
  expect(JSON.stringify([...store])).toBe(once)
})
test('l\'étagère est vide au départ, sauf pour les enquêtes déjà jouées', () => {
  const played = { ...c, id: 'autre' }
  expect(onShelf([c, played])).toEqual([])
  addSolved(played, played.intrigues[0].id)
  expect(onShelf([c, played])).toEqual([played])
  putOnShelf([c, played], c, true)
  expect(onShelf([c, played])).toEqual([c, played])
})
test('un code coupé ne change rien', () => {
  writeStars('enquete:petite', 4)
  const code = backup([c])
  const before = JSON.stringify([...store])
  for (const bad of ['', 'bonjour', 'BASTIAC1.', 'BASTIAC1.a', code.slice(0, -5), code.slice(0, -1), 'BASTIAC2.e30.', 'BASTIAC-ETAGERE.inconnue']) expect(restore([c], bad)).toBeUndefined()
  expect(JSON.stringify([...store])).toBe(before)
})
test('un code trafiqué ne casse rien', () => {
  expect(restore([c], encode({ shelf: [1, null], solved: { petite: 'x', autre: [2] }, stars: [9], ideas: [{ id: 1 }, null], sent: 3, games: { petite: { code: 'x' } } }))).toBe('tout')
  expect([solved(c), readIdeas(), load(c), readStars('enquete:petite'), onShelf([c])]).toEqual([[], [], undefined, 0, []])
})
