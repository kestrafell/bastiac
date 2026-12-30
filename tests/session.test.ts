import { expect, test } from 'vitest'
import { partyCode } from '../engine/rules/party'
import { archive, canAccuse, confront, observe, pin, restore, start, type Session } from '../engine/rules/session'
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
test('une confrontation fausse coûte 3, une seule fois, dans les deux sens', () => {
  const s = fresh({ pile: ['f1', 'x'], board: ['d0', 'em0'] })
  const once = confront(c, s, 'f1', 'd0')
  expect([once.result, once.state.credibility, once.state.pile[0]]).toEqual(['faux', 6, 'f1'])
  expect(confront(c, once.state, 'd0', 'f1')).toEqual({ state: once.state, result: 'deja' })
  const twice = confront(c, { ...once.state, credibility: 3 }, 'd0', 'em0')
  expect([twice.state.credibility, twice.state.over]).toEqual([0, true])
  for (const o of [pin(twice.state), archive(twice.state), observe(c, twice.state, 'd0'), confront(c, twice.state, 'f1', 'em0')]) expect(o.result).toBe('interdit')
  expect(canAccuse(twice.state)).toBe(true)
})
test('une confrontation juste ouvre l’aveu une seule fois', () => {
  const s = fresh({ pile: ['f0', 'd3'], board: ['d0'] })
  const o = confront(c, s, 'f0', 'd0')
  expect([o.result, o.state.credibility, o.state.found.length, o.state.pile]).toEqual(['juste', 9, 1, ['v0', 'f0', 'd3']])
  expect(confront(c, { ...o.state, pile: ['f0', 'd3'] }, 'd0', 'f0').result).toBe('deja')
})
test('il faut une carte épinglée, et l’autre en main ou épinglée', () => {
  const s = fresh({ pile: ['f0', 'd3'], board: ['d0', 'f1'], archive: ['d1'] })
  expect(confront(c, s, 'f0', 'd1').result).toBe('interdit')
  expect(confront(c, s, 'd3', 'd0').result).toBe('interdit')
  expect(confront(c, s, 'd0', 'd0').result).toBe('interdit')
  expect(confront(c, s, 'd0', 'f1').result).toBe('faux')
})
test('regarder de plus près ne coûte rien et ne compte pas', () => {
  const hidden = structuredClone(c)
  const version = hidden.cards.find((x) => x.id === 'f0')!.versions[1]
  version.detail = 'Une rayure.'
  version.facts[0].needsDetail = true
  const s = fresh({ pile: ['f0'], board: ['d0'] })
  const o = confront(hidden, s, 'f0', 'd0')
  expect(o).toEqual({ state: s, result: 'observer' })
  expect(confront(hidden, observe(hidden, s, 'f0').state, 'f0', 'd0').result).toBe('juste')
})
test('reprendre aux archives coûte 1, jusqu’à zéro', () => {
  const s = fresh({ board: ['d0'], archive: ['d1', 'd2'] })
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
  pin(s); archive(s); observe(c, s, 'f0'); confront(c, s, 'f0', 'd0'); confront(c, s, 'f0', 'f1'); restore(s, 'd1')
})
test('le jeu demande de regarder, que la paire soit juste ou non', () => {
  const hidden = structuredClone(c)
  hidden.cards.find((x) => x.id === 'em0')!.versions[0].detail = 'Une tache.'
  const s = fresh({ pile: ['em0'], board: ['d0'] })
  expect(confront(hidden, s, 'em0', 'd0')).toEqual({ state: s, result: 'observer' })
  expect(confront(hidden, observe(hidden, s, 'em0').state, 'em0', 'd0').result).toBe('faux')
})
test('la même personne : elle a déjà changé de version, cela ne coûte rien', () => {
  const s = fresh({ pile: ['v0'], board: ['d0'] })
  expect(confront(c, s, 'v0', 'd0')).toEqual({ state: s, result: 'personne' })
})
