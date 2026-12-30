import { expect, test } from 'vitest'
import { ecluse as c } from '../cases/ecluse/case'
import { clash } from '../engine/rules/clash'
import { allParties, deal, intrigueOf } from '../engine/rules/party'
import { checkCase } from '../tools/case-linter/check'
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
