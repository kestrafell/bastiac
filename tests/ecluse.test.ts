// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { ecluse as c } from '../cases/ecluse/case'
import { clash } from '../engine/rules/clash'
import { allParties, deal, intrigueOf } from '../engine/rules/party'
import { checkCase } from '../tools/case-linter/check'
import { canAccuse, confront, follow, start, type Session } from '../engine/rules/session'
import { judge, truthOf } from '../engine/rules/verdict'
import { seeded } from './small-case'
import { measure } from './measure'
import { PLAYERS } from './players'

test('l’écluse passe le contrôle', () => expect(checkCase(c)).toEqual([]))
test('14 cartes à trier, puis 13 réparties entre les pistes', () => {
  for (const p of allParties(c)) expect([1, 2].map((n) => deal(c, p).filter((x) => x.pile === n).length)).toEqual([14, 13])
})
test('la deuxième version tombe pour les trois menteurs, et une seule trace n’innocente pas', () => {
  for (const p of allParties(c)) {
    const cards = deal(c, p)
    const { culprit } = intrigueOf(c, p)
    const broken = cards.filter((x) => x.id.startsWith('aveu-')).map((a) => [a.speaker, cards.filter((b) => clash(a, b) === 'oui').map((b) => b.id.split('-')[0])])
    expect(Object.fromEntries(broken)).toEqual(Object.fromEntries([culprit, ...p.liars].map((id) => [id, [id === culprit ? 'trace' : 'loin']])))
  }
})
test('la trace lointaine règle tout d’un coup, ou après la nouvelle version', () => {
  const p = allParties(c)[0]
  const [x] = p.liars
  const [dit, temoin, loin, aveu] = ['dit', 'temoin', 'loin', 'aveu'].map((k) => `${k}-${x}`)
  const from = (pile: string[], board: string[]) => ({ ...start(c, p, seeded(1)), pile, second: [], board })
  const about = (s: Session) => judge(c, s, truthOf(c, p)).missed.map((m) => m.cards.join('|')).filter((m) => m.includes(x))
  const direct = confront(c, from([loin, 'ecrit-dette'], [dit, temoin]), loin, dit)
  expect([direct.result, direct.state.credibility, direct.state.pile, direct.state.board, about(direct.state)]).toEqual(['juste', 9, ['ecrit-dette'], [], []])
  const first = confront(c, from([temoin], [dit, loin]), temoin, dit)
  expect([first.result, first.state.pile, first.state.board, about(first.state)]).toEqual(['juste', [aveu], [loin], [`${aveu}|${loin}`]])
  const second = confront(c, first.state, aveu, loin)
  expect([second.result, second.state.pile, second.state.board, about(second.state)]).toEqual(['juste', [], [], []])
})
test('un suspect ne prétend jamais protéger celui qu’il dénonce', () => {
  for (const { speaker, id } of c.cards.filter((x) => x.id.startsWith('temoin-'))) {
    const name = c.suspects.find((x) => x.id === id.slice(7))!.name.split(' ')[0]
    expect(c.cards.find((x) => x.id === `aveu-${speaker}`)!.versions[0].text).not.toContain(name)
  }
})
test('chaque suspect a un secret à raconter', () => { for (const x of c.suspects) expect(x.secret).toBeTruthy() })
test('un témoin ne parle jamais de lui, et chaque suspect témoigne une fois', () => {
  const seen = c.cards.filter((x) => x.id.startsWith('temoin-'))
  for (const x of seen) expect(x.id).not.toBe(`temoin-${x.speaker}`)
  expect(new Set(seen.map((x) => x.speaker)).size).toBe(5)
})
test('deux versions d’une carte se ressemblent', () => {
  for (const { id, versions } of c.cards) {
    const [a, b] = versions
    if (b) for (const [x, y] of [[a.text, b.text], [a.detail ?? '', b.detail ?? '']]) expect([id, Math.abs(x.length - y.length) <= 30]).toEqual([id, true])
  }
})
test('les écrits sur la méthode et le mobile ne nomment aucun suspect', () => {
  const names = c.suspects.flatMap((s) => s.name.split(' '))
  for (const card of c.cards.filter((x) => /^(ecrit|constat)-/.test(x.id))) for (const v of card.versions) for (const n of names) expect(`${v.text} ${v.detail ?? ''}`).not.toContain(n)
})
test('les pistes : cinq gratuites, puis un point chacune, et tout reste atteignable', () => {
  for (const p of allParties(c)) {
    let s: Session = { ...start(c, p, seeded(1)), pile: [], archive: [] }
    expect([follow(c, { ...s, pile: ['dit-odile'] }, 'odile').result, canAccuse(start(c, p, seeded(1))), canAccuse(s)]).toEqual(['interdit', false, true])
    const paid = c.leads!.list.map(({ id }) => {
      const o = follow(c, s, id)
      expect([o.result, o.state.pile.length > 0, follow(c, { ...o.state, pile: [] }, id).result]).toEqual(['fait', true, 'interdit'])
      s = { ...o.state, pile: [], archive: [...o.state.archive, ...o.state.pile] }
      return s.credibility
    })
    expect(paid).toEqual([9, 9, 9, 9, 9, 8, 7, 6])
    expect(s.archive.length).toBe(13)
  }
  expect(follow(c, { ...start(c, allParties(c)[0], seeded(1)), pile: [], credibility: 1, leads: ['odile', 'theo', 'raymond', 'helene', 'denis'] }, 'rive').result).toBe('interdit')
})
test('aucun lieu ne donne à la fois la méthode et le mobile', () => {
  for (const { method, motive } of c.intrigues) for (const { cards } of c.leads!.list) expect(cards.includes(`constat-${method}`) && cards.includes(`constat-${motive}`)).toBe(false)
})
test('un joueur attentif s’en sort une fois sur deux', () => {
  const { resolue } = measure(c, PLAYERS.attentif, 60)
  expect(resolue).toBeGreaterThan(0.4)
  expect(resolue).toBeLessThan(0.75)
})
