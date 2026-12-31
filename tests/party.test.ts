// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { allParties, deal, drawParty, parseCode, partyCode } from '../engine/rules/party'
import { seeded, smallCase } from './small-case'

test('36 parties distinctes', () => {
  expect(new Set(allParties(smallCase).map((p) => partyCode(smallCase, p))).size).toBe(36)
})
test('chaque suspect est coupable une fois sur cinq', () => {
  const rng = seeded(1)
  const culprits = Array.from({ length: 6000 }, () => drawParty(smallCase, rng))
    .map((p) => smallCase.intrigues.find((i) => i.id === p.intrigue)!.culprit)
  for (const s of smallCase.suspects) {
    expect(Math.abs(culprits.filter((c) => c === s.id).length / 6000 - 0.2)).toBeLessThan(0.03)
  }
})
test('la même solution ne revient jamais deux fois de suite', () => {
  const rng = seeded(2)
  let last: string | undefined
  const seen = new Set<string>()
  for (let i = 0; i < 500; i++) {
    const { intrigue } = drawParty(smallCase, rng, last)
    expect(intrigue).not.toBe(last)
    seen.add(last = intrigue)
  }
  expect(seen.size).toBe(6)
})
test('le coupable ne compte jamais parmi les innocents qui mentent', () => {
  for (const p of allParties(smallCase)) {
    expect(p.liars).not.toContain(smallCase.intrigues.find((i) => i.id === p.intrigue)!.culprit)
    expect(new Set(p.liars).size).toBe(2)
  }
})
test('14 puis 13 cartes en pile, et 3 aveux', () => {
  for (const p of allParties(smallCase)) {
    const cards = deal(smallCase, p)
    expect([1, 2, 'aveu'].map((n) => cards.filter((c) => c.pile === n).length)).toEqual([14, 13, 3])
  }
})
test('un code se relit, même après un ajout d’intrigue', () => {
  const more = { ...smallCase, intrigues: [{ ...smallCase.intrigues[0], id: 'neuve' }, ...smallCase.intrigues] }
  for (const p of allParties(smallCase)) expect(parseCode(more, partyCode(smallCase, p))).toEqual(p)
})
test('un code abîmé, étranger ou d’une autre version est refusé', () => {
  const code = partyCode(smallCase, allParties(smallCase)[0])
  for (const bad of ['', code.slice(1), code.slice(0, -2), `${code}AA`, 'é%&', 'AAAA']) expect(parseCode(smallCase, bad)).toBeUndefined()
  expect(parseCode({ ...smallCase, version: 2 }, code)).toBeUndefined()
  expect(parseCode({ ...smallCase, id: 'autre' }, code)).toBeUndefined()
})
test('le code ne montre pas l’intrigue à la lecture', () => {
  for (const p of allParties(smallCase)) {
    expect(Buffer.from(partyCode(smallCase, p), 'base64url').toString('latin1')).not.toContain(p.intrigue)
  }
})
