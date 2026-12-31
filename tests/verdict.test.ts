// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { pairKey, start } from '../engine/rules/session'
import { judge } from '../engine/rules/verdict'
import { seeded, smallCase as c } from './small-case'

const s = start(c, { intrigue: 'i0', liars: ['s1', 's2'] }, seeded(1))
const right = { qui: 's0', comment: 'm0', pourquoi: 'w0' }
const proofs = [pairKey('v0', 'r0'), pairKey('em0', 'cm0'), pairKey('ew0', 'cw0')]

test('les quatre résultats', () => {
  expect(judge(c, { ...s, found: proofs }, right).verdict).toBe('resolue')
  expect(judge(c, { ...s, found: proofs.slice(1) }, right).verdict).toBe('intuition')
  expect(judge(c, { ...s, found: proofs }, { ...right, comment: 'm1' }).verdict).toBe('fragile')
  expect(judge(c, { ...s, found: proofs }, { ...right, qui: 's1' }).verdict).toBe('erreur')
})
test('les preuves et ce qui manque', () => {
  const { proven, missed } = judge(c, { ...s, found: proofs.slice(1) }, right)
  expect(proven).toEqual(['comment', 'pourquoi'])
  expect(missed.map((x) => x.cards.join('|')).sort()).toEqual(['d0|f0', 'd1|f1', 'd2|f2', 'v0|r0'])
})
