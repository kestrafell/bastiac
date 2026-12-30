// SPDX-License-Identifier: GPL-3.0-or-later
import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { byScore, cleanReasons, REASONS, reasonText, scoreOf, scoreText, type Votes } from '../engine/rules/votes'

const votes: Votes = { a: [0, 0, 0, 1, 1], b: [0, 0, 0, 0, 0], c: [0, 0, 0, 5, 5], d: [1, 0, 0, 0, 0], abime: [1, 2], faux: [0, 0, 0, 0, -3] }

test('la moyenne et le nombre de votes', () => {
  expect(scoreText(scoreOf(votes, 'a')!)).toBe('★ 4,5 sur 5, 2 votes')
  expect(scoreText(scoreOf(votes, 'd')!)).toBe('★ 1,0 sur 5, 1 vote')
  for (const key of ['b', 'abime', 'faux', 'inconnu']) expect(scoreOf(votes, key)).toBeUndefined()
})
test('beaucoup de bonnes notes passent devant une seule excellente', () => {
  const some: Votes = { un: [0, 0, 0, 0, 1], cent: [0, 0, 0, 20, 80], mauvais: [1, 0, 0, 0, 0] }
  expect(byScore(['mauvais', 'x', 'un', 'y', 'cent'], some, (x) => x)).toEqual(['cent', 'un', 'x', 'y', 'mauvais'])
  // À note égale, le plus voté passe devant.
  expect(byScore(['a', 'c'], votes, (x) => x)).toEqual(['c', 'a'])
})
test('les raisons : les plus citées, et rien d’inconnu', () => {
  const all = { 'enquete:x': { difficile: 5, histoire: 12, '<b>': 99, facile: -1, confus: '3', rythme: 1, indices: 2 } }
  expect(reasonText(all, 'enquete:x')).toBe('Histoire prenante (12), Trop difficile (5), Indices malins (2)')
  for (const bad of [undefined, null, 3, { 'enquete:x': 'a' }, { 'enquete:x': null }]) expect(reasonText(bad, 'enquete:x')).toBe('')
  expect(cleanReasons('idee:x', ['envie', 'histoire', 'envie', 3, 'toString', 'vu', 'flou', 'original'])).toEqual(['envie', 'vu', 'flou'])
  // Autant de quoi dire du bien que du mal.
  for (const x of Object.values(REASONS)) expect(Object.keys(x).length % 2).toBe(0)
})
test('chaque vote du dépôt désigne une enquête ou une idée qui existe', () => {
  const all = JSON.parse(readFileSync('votes/votes.json', 'utf8')) as Votes
  for (const key of Object.keys(all).filter((x) => x !== 'avis')) {
    const [kind, id] = key.split(':')
    expect([key, existsSync(kind === 'enquete' ? `cases/${id}/case.ts` : `ideas/${id}.txt`)]).toEqual([key, true])
    expect(scoreOf(all, key)).toBeDefined()
  }
})
