// SPDX-License-Identifier: GPL-3.0-or-later
import { beforeEach, expect, test, vi } from 'vitest'
import { partyCode } from '../engine/rules/party'
import { start, type Session } from '../engine/rules/session'
import { addSolved, edited, load, markEdition, outdated, save, solved, started } from '../engine/ui/save'
import { FOLDERS, readCase } from '../tools/catalogue'
import { known, printOf, problemWith } from '../tools/editions'
import { seeded, smallCase as c } from './small-case'

beforeEach(() => {
  const memory = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => memory.set(k, v), removeItem: (k: string) => memory.delete(k) })
})
const party = { intrigue: 'i0', liars: ['s1', 's2'] }
const next = { ...c, version: c.version + 1, news: 'un indice de plus.' }

test('chaque enquête a son édition enregistrée', async () => {
  const all = known()
  for (const x of await Promise.all(FOLDERS.map(readCase))) expect(problemWith(x, all)).toBeUndefined()
})
test('changer un fait demande une nouvelle édition, corriger une phrase non', () => {
  const all = { [c.id]: { version: c.version, print: printOf(c) } }
  const typo = structuredClone(c)
  typo.cards[0].versions[0].text += ' !'
  expect(problemWith(typo, all)).toBeUndefined()
  const clue = structuredClone(c)
  clue.cards[0].versions[0].facts[0].value = 'autre'
  expect(problemWith(clue, all)).toContain('Passe « version » à 2')
  expect(problemWith({ ...clue, version: 2 }, all)).toContain('à enregistrer')
})
test('la même édition reprend la partie, une autre la refuse et le dit, sans toucher aux solutions', () => {
  markEdition(c)
  const s: Session = start(c, party, seeded(1))
  save(c, s)
  addSolved(c, 'i1')
  expect([started(c), outdated(c), edited(c), load(c)]).toEqual([true, false, false, s])
  expect([started(next), outdated(next), edited(next), load(next), solved(next)]).toEqual([false, true, true, undefined, ['i1']])
  expect(partyCode(next, party)).not.toBe(s.code)
  markEdition(next)
  expect([edited(next), outdated(next)]).toEqual([false, true])
})
