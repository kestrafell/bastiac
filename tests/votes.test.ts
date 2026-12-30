// SPDX-License-Identifier: GPL-3.0-or-later
import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { byScore, scoreOf, scoreText, type Votes } from '../engine/rules/votes'

const votes: Votes = { a: [0, 0, 0, 1, 1], b: [0, 0, 0, 0, 0], c: [0, 0, 0, 5, 5], d: [1, 0, 0, 0, 0], abime: [1, 2], faux: [0, 0, 0, 0, -3] }

test('la moyenne et le nombre de votes', () => {
  expect(scoreText(scoreOf(votes, 'a')!)).toBe('★ 4,5 sur 5, 2 votes')
  expect(scoreText(scoreOf(votes, 'd')!)).toBe('★ 1,0 sur 5, 1 vote')
  for (const key of ['b', 'abime', 'faux', 'inconnu']) expect(scoreOf(votes, key)).toBeUndefined()
})
test('à note égale, le plus voté passe devant, et sans vote l’ordre reste', () => {
  expect(byScore(['x', 'd', 'a', 'y', 'c'], votes, (x) => x)).toEqual(['c', 'a', 'd', 'x', 'y'])
})
test('chaque vote du dépôt désigne une enquête ou une idée qui existe', () => {
  const all = JSON.parse(readFileSync('votes/votes.json', 'utf8')) as Votes
  for (const key of Object.keys(all)) {
    const [kind, id] = key.split(':')
    expect([key, existsSync(kind === 'enquete' ? `cases/${id}/case.ts` : `ideas/${id}.txt`)]).toEqual([key, true])
    expect(scoreOf(all, key)).toBeDefined()
  }
})
