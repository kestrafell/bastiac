// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { partyCode } from '../engine/rules/party'
import { archive, canAccuse, confront, finished, LATER, later, pin, restore, start, unpin, type Session } from '../engine/rules/session'
import { seeded, smallCase as c } from './small-case'

/** s0 coupable, s1 et s2 mentent. */
const party = { intrigue: 'i0', liars: ['s1', 's2'] }
const fresh = (over: Partial<Session> = {}): Session => ({ ...start(c, party, seeded(1)), ...over })
const frozen = (s: Session): Session => { Object.values(s).forEach((v) => Object.freeze(v)); return Object.freeze(s) }

test('le départ', () => {
  const s = fresh()
  expect([s.pile.length, s.second.length, s.credibility, s.over, s.code]).toEqual([14, 13, 9, false, partyCode(c, party)])
  expect(start(c, party, seeded(2)).pile).not.toEqual(s.pile)
})
test('la septième carte demande une place', () => {
  const s = fresh({ pile: ['d0', 'd1'], board: ['em0', 'em1', 'em2', 'ew0', 'ew1', 'ew2'] })
  expect(pin(s)).toEqual({ state: s, result: 'plein' })
  const { state, result } = pin(s, 'em1')
  expect(result).toBe('fait')
  expect(state.board).toEqual(['em0', 'em2', 'ew0', 'ew1', 'ew2', 'd0'])
  expect([state.archive, state.pile, state.credibility]).toEqual([['em1'], ['d1'], 9])
  expect(pin(s, 'f4').result).toBe('interdit')
})
test('une carte épinglée part aux archives gratuitement, et libère sa place', () => {
  const s = frozen(fresh({ pile: ['d0'], board: ['em0', 'em1', 'em2'], archive: ['d1'] }))
  const { state, result } = unpin(s, 'em1')
  expect([result, state.board, state.archive, state.pile, state.credibility]).toEqual(['fait', ['em0', 'em2'], ['d1', 'em1'], ['d0'], 9])
  expect(unpin(s, 'd0')).toEqual({ state: s, result: 'interdit' })
  expect(unpin({ ...s, over: true }, 'em1').result).toBe('interdit')
  expect(unpin({ ...s, pile: [] }, 'em1').result).toBe('fait')
})
test('une confrontation fausse coûte 3, une seule fois, dans les deux sens', () => {
  const s = fresh({ pile: ['f1', 'x'], board: ['d0', 'em0'] })
  const once = confront(c, s, 'f1', 'd0')
  expect([once.result, once.state.credibility, once.state.pile[0]]).toEqual(['faux', 6, 'f1'])
  expect(confront(c, once.state, 'd0', 'f1')).toEqual({ state: once.state, result: 'deja' })
  const twice = confront(c, { ...once.state, credibility: 3 }, 'd0', 'em0')
  expect([twice.state.credibility, twice.state.over]).toEqual([0, true])
  for (const o of [pin(twice.state), archive(twice.state), later(twice.state), confront(c, twice.state, 'f1', 'em0')]) expect(o.result).toBe('interdit')
  expect(canAccuse(twice.state)).toBe(true)
})
test('une confrontation juste ouvre l’aveu une seule fois', () => {
  const s = fresh({ pile: ['f0', 'd3'], board: ['d0'] })
  const o = confront(c, s, 'f0', 'd0')
  expect([o.result, o.state.credibility, o.state.found.length, o.state.pile]).toEqual(['juste', 9, 1, ['v0', 'd3']])
  expect(confront(c, { ...o.state, pile: ['f0', 'd3'], board: ['d0'] }, 'd0', 'f0').result).toBe('deja')
})
test('il faut une carte épinglée, et l’autre en main ou épinglée', () => {
  const s = fresh({ pile: ['f0', 'd3'], board: ['d0', 'f1'], archive: ['d1'] })
  expect(confront(c, s, 'f0', 'd1').result).toBe('interdit')
  expect(confront(c, s, 'd3', 'd0').result).toBe('interdit')
  expect(confront(c, s, 'd0', 'd0').result).toBe('interdit')
  expect(confront(c, s, 'd0', 'f1').result).toBe('faux')
})
test('la première reprise aux archives est gratuite, la deuxième ne l’est plus', () => {
  const o = restore(fresh({ archive: ['d1', 'd2'] }), 'd1')
  expect([o.state.credibility, o.state.restored]).toEqual([9, true])
  expect(restore(fresh({ credibility: 1, archive: ['d1'] }), 'd1').state.over).toBe(false)
  expect(restore(o.state, 'd2').state.credibility).toBe(8)
})
test('jamais plus de deux papiers ou objets de suite tant qu’il reste quelqu’un à écouter', () => {
  const cards = new Map(c.cards.map((x) => [x.id, x]))
  for (let seed = 0; seed < 200; seed++) {
    const { pile } = start(c, party, seeded(seed))
    const dry = pile.map((id) => cards.get(id)!.speaker === undefined)
    dry.forEach((x, i) => { if (x && dry[i - 1] && dry[i - 2]) expect(dry.slice(i)).not.toContain(false) })
    expect(new Set(pile).size).toBe(14)
  }
})
test('reprendre aux archives coûte ensuite 1, jusqu’à zéro', () => {
  const s = fresh({ board: ['d0'], archive: ['d1', 'd2'], restored: true })
  const o = restore(s, 'd1')
  expect([o.state.board, o.state.archive, o.state.credibility]).toEqual([['d0', 'd1'], ['d2'], 8])
  expect(restore({ ...s, credibility: 1 }, 'd1').state.over).toBe(true)
  const full = { ...s, board: ['em0', 'em1', 'em2', 'ew0', 'ew1', 'ew2'] }
  expect(restore(full, 'd1')).toEqual({ state: full, result: 'plein' })
  expect(restore(full, 'd1', 'em0').state.archive).toEqual(['d2', 'em0'])
  expect(restore(s, 'f4').result).toBe('interdit')
})
test('la seconde pile suit la première, et permet d’accuser', () => {
  const s = fresh({ pile: ['d0'], second: ['f3', 'f4'] })
  expect(canAccuse(s)).toBe(false)
  const { state } = archive(s)
  expect([state.pile, state.second, canAccuse(state)]).toEqual([['f3', 'f4'], [], true])
  expect(archive(archive(archive(state).state).state).result).toBe('interdit')
})
test('aucun geste ne change l’état reçu', () => {
  const s = frozen(fresh({ pile: ['f0', 'd3'], board: ['d0', 'f1'], archive: ['d1'] }))
  pin(s); archive(s); later(s); confront(c, s, 'f0', 'd0'); confront(c, s, 'f0', 'f1'); restore(s, 'd1')
})
test('la même personne : elle a déjà changé de version, cela ne coûte rien', () => {
  const s = fresh({ pile: ['v0'], board: ['d0'] })
  expect(confront(c, s, 'v0', 'd0')).toEqual({ state: s, result: 'personne' })
})
test('plus tard : sous la pile, trois fois par partie', () => {
  let s = fresh({ pile: ['d0', 'em0', 'f1'], second: [] })
  for (const next of ['em0', 'f1', 'd0']) {
    const o = later(s)
    expect([o.result, o.state.pile[0], o.state.credibility]).toEqual(['fait', next, s.credibility])
    s = o.state
  }
  expect([LATER, s.later, s.pile]).toEqual([3, 0, ['d0', 'em0', 'f1']])
  expect(later(s)).toEqual({ state: s, result: 'interdit' })
})
test('plus tard : la carte revient après toutes les autres, seconde pile comprise', () => {
  const s = fresh({ pile: ['d0', 'em0'], second: ['f3', 'f4'] })
  const once = later(s).state
  expect([once.pile, once.second]).toEqual([['em0'], ['f3', 'f4', 'd0']])
  const twice = later(once).state
  expect([twice.pile, twice.second]).toEqual([['f3', 'f4', 'd0', 'em0'], []])
})
test('les deux cartes d’une contradiction trouvée se rangent seules', () => {
  const s = frozen(fresh({ pile: ['f0', 'd3'], board: ['d1', 'd0'], archive: ['em0'] }))
  const { state } = confront(c, s, 'f0', 'd0')
  expect([state.pile, state.board, state.archive, state.credibility]).toEqual([['v0', 'd3'], ['d1'], ['em0', 'f0', 'd0'], 9])
  expect(['f0', 'd0', 'd1', 'v0'].map((x) => finished(c, state, x))).toEqual([true, true, false, false])
  const last = confront(c, fresh({ pile: ['f0'], second: ['f3'], board: ['d0'] }), 'f0', 'd0').state
  expect([last.pile, last.second]).toEqual([['v0', 'f3'], []])
})
test('plus tard ne sert à rien sur la dernière carte de la pile', () => {
  const s = fresh({ pile: ['d0'], second: [] })
  expect(later(s)).toEqual({ state: s, result: 'interdit' })
})
