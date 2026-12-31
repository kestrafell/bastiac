// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { clarte as c } from '../cases/clarte/case'
import { clash } from '../engine/rules/clash'
import { accused, beliefs } from '../engine/rules/oracle'
import { allParties, deal, intrigueOf, roleOf } from '../engine/rules/party'
import { archive, confront, start, type Session } from '../engine/rules/session'
import { checkCase } from '../tools/case-linter/check'
import { measure } from './measure'
import { PLAYERS } from './players'
import { seeded } from './small-case'

test('Clarté passe le contrôle', () => expect(checkCase(c)).toEqual([]))
test('28 cartes à trier, 15 puis 13, et le verdict de Clarté en tête', () => {
  for (const [i, p] of allParties(c).entries()) {
    expect([1, 2].map((n) => deal(c, p).filter((x) => x.pile === n).length)).toEqual([15, 13])
    expect(start(c, p, seeded(i)).pile[0]).toBe('clarte')
  }
})
test('un innocent aussi se fait prendre deux fois, et seule la dernière version sépare les deux', () => {
  const seconds = new Map<string, number>()
  for (const p of allParties(c)) {
    const cards = deal(c, p)
    const { culprit } = intrigueOf(c, p)
    const falls = (kind: string) => cards.filter((x) => x.id.startsWith(kind) && cards.some((y) => y.kind === 'constat' && clash(x, y) === 'oui')).map((x) => x.speaker!)
    const [twice, once] = ['double', 'menteur'].map((role) => p.liars.filter((id) => roleOf(c, p, id) === role))
    expect([twice.length, once.length]).toEqual([1, 1])
    expect(falls('aveu-').sort()).toEqual([culprit, ...twice].sort())
    expect(falls('dernier-')).toEqual([culprit])
    // Ils ne prétendent jamais avoir été seuls au même endroit.
    const said = [culprit, ...twice].map((id) => cards.find((x) => x.id === `aveu-${id}`)!)
    expect(said[0].facts).not.toEqual(said[1].facts)
    for (const x of cards.filter((y) => /^(aveu|dernier)-/.test(y.id))) expect(x.detail).toMatch(/^Clarté a vérifié : « Vrai, 94 %\./)
    for (const [i, x] of said.entries()) seconds.set(`${x.text} ${i}`, (seconds.get(`${x.text} ${i}`) ?? 0) + 1)
  }
  // Chaque faux lieu sert au coupable comme à l'innocent.
  expect(seconds.size).toBe(10)
})
test('le premier nom de Clarté tombe autant sur chacun, coupable ou non', () => {
  const seen = new Map<string, number>()
  for (const p of allParties(c)) {
    const { suspect } = accused(c, start(c, p, seeded(1)))
    const key = `${intrigueOf(c, p).id}/${suspect}`
    seen.set(key, (seen.get(key) ?? 0) + 1)
    expect(deal(c, p).find((x) => x.id === 'clarte')!.text).toContain(c.suspects.find((x) => x.id === suspect)!.name)
  }
  expect([seen.size, new Set(seen.values()).size]).toEqual([30, 1])
})
test('Clarté change d’avis avec ce que tu trouves, jamais avant', () => {
  const p = allParties(c).find((x) => x.draw === 4 && x.intrigue === 'stylo' && x.liars.join() === 'ousmane,milan')!
  const at = (s: Session, pile: string[], board: string[]): Session => ({ ...s, pile, board, second: [] })
  let s = at(start(c, p, seeded(1)), ['temoin-milan', 'clarte'], ['dit-milan'])
  expect(accused(c, s)).toEqual({ suspect: 'remi', why: 'croit' })
  s = confront(c, s, 'temoin-milan', 'dit-milan').state
  expect(accused(c, s)).toEqual({ suspect: 'milan', why: 'fausse' })
  // La nouvelle version est lue : elle le croit de nouveau, et revient à son premier nom.
  s = archive(s).state
  expect([beliefs(c, s).milan, accused(c, s).suspect]).toEqual(['verifie', 'remi'])
  s = confront(c, at(s, ['temoin-solene', 'clarte'], ['dit-solene', 'trace-solene', 'trace-agathe', 'trace-remi']), 'temoin-solene', 'dit-solene').state
  const place = deal(c, p).find((x) => x.id === 'aveu-solene')!.facts[0].key.replace('lieu', 'trace')
  s = confront(c, s, 'aveu-solene', place).state
  expect([s.pile[0], accused(c, s)]).toEqual(['dernier-solene', { suspect: 'solene', why: 'fausse' }])
  s = confront(c, s, 'dernier-solene', 'trace-solene').state
  expect(accused(c, s)).toEqual({ suspect: 'solene', why: 'trompee' })
})
test('opposer un pourcentage à une carte, ou un lieu dont personne n’a parlé, ne coûte rien', () => {
  const p = allParties(c)[0]
  for (const x of deal(c, p).filter((y) => y.id !== 'clarte')) {
    const s = { ...start(c, p, seeded(1)), pile: ['clarte'], board: [x.id] }
    expect([x.id, confront(c, s, 'clarte', x.id).result]).toEqual([x.id, 'presque'])
  }
  for (const { id } of c.suspects) expect(confront(c, { ...start(c, p, seeded(1)), pile: [`trace-${id}`], board: [`dit-${id}`] }, `trace-${id}`, `dit-${id}`).result).toBe('presque')
})
test('chacun témoigne une fois, jamais de lui-même, et a son secret', () => {
  const seen = c.cards.filter((x) => x.id.startsWith('temoin-'))
  for (const x of seen) expect(x.id).not.toBe(`temoin-${x.speaker}`)
  expect(new Set(seen.map((x) => x.speaker)).size).toBe(5)
  for (const x of c.suspects) expect(x.secret).toBeTruthy()
})
test('deux versions d’une carte se ressemblent', () => {
  for (const { id, versions: [a, b] } of c.cards) if (b) for (const [x, y] of [[a.text, b.text], [a.detail ?? '', b.detail ?? '']]) expect([id, Math.abs(x.length - y.length) <= 30]).toEqual([id, true])
})
test('les écrits et les objets ne nomment aucun suspect', () => {
  const names = c.suspects.flatMap((s) => s.name.split(' '))
  for (const card of c.cards.filter((x) => /^(ecrit|constat|trace)-/.test(x.id))) for (const v of card.versions) for (const n of names) expect(`${card.title} ${v.text} ${v.detail ?? ''}`).not.toContain(n)
})
test('un joueur attentif s’en sort une fois sur deux', () => {
  const { resolue } = measure(c, PLAYERS.attentif, 5)
  expect(resolue).toBeGreaterThan(0.4)
  expect(resolue).toBeLessThan(0.75)
})
