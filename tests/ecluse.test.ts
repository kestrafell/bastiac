import { expect, test } from 'vitest'
import { ecluse as c } from '../cases/ecluse/case'
import { clash } from '../engine/rules/clash'
import { allParties, deal, intrigueOf } from '../engine/rules/party'
import { checkCase } from '../tools/case-linter/check'
import { confront, start } from '../engine/rules/session'
import { judge, truthOf } from '../engine/rules/verdict'
import { seeded } from './small-case'
import { measure } from './measure'
import { PLAYERS } from './players'

test('l’écluse passe le contrôle', () => expect(checkCase(c)).toEqual([]))
test('27 cartes à trier dans chaque partie, 14 puis 13', () => {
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
test('la trace lointaine fait tomber les deux déclarations, dans les deux ordres', () => {
  const p = allParties(c)[0]
  const liar = p.liars[0]
  const pair = [`dit-${liar}`, `loin-${liar}`]
  const s = { ...start(c, p, seeded(1)), pile: [pair[1], `ecrit-dette`], second: [], board: [pair[0], `temoin-${liar}`] }
  const o = confront(c, s, pair[1], pair[0])
  expect([o.result, o.state.credibility, o.state.pile, o.state.board]).toEqual(['juste', 9, [`aveu-${liar}`, pair[1], 'ecrit-dette'], []])
  const again = confront(c, { ...o.state, pile: [`aveu-${liar}`], board: [pair[1]] }, `aveu-${liar}`, pair[1])
  expect([again.result, again.state.pile, again.state.board]).toEqual(['juste', [], []])
  const truth = truthOf(c, p)
  const missed = judge(c, again.state, truth).missed.map((x) => x.cards.join('|'))
  expect(missed.some((x) => x.includes(liar))).toBe(false)
  expect(missed).toHaveLength(6)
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
test('un joueur attentif s’en sort une fois sur deux', () => {
  const { resolue } = measure(c, PLAYERS.attentif, 60)
  expect(resolue).toBeGreaterThan(0.4)
  expect(resolue).toBeLessThan(0.75)
})
