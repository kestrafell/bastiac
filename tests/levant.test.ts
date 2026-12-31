// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { levant as c } from '../cases/levant/case'
import { clash } from '../engine/rules/clash'
import { allParties, deal, intrigueOf } from '../engine/rules/party'
import type { ShownCard } from '../engine/rules/types'
import { checkCase } from '../tools/case-linter/check'
import { start } from '../engine/rules/session'
import { seeded } from './small-case'
import { measure } from './measure'
import { PLAYERS } from './players'

test('« L’heure de trop » passe le contrôle', () => expect(checkCase(c)).toEqual([]))
test('28 cartes à trier dans chaque partie, 15 puis 13', () => {
  for (const p of allParties(c)) expect([1, 2].map((n) => deal(c, p).filter((x) => x.pile === n).length)).toEqual([15, 13])
})
test('la carte des montres arrive en tête, quel que soit le tirage', () => {
  for (const [i, p] of allParties(c).entries()) expect(start(c, p, seeded(i)).pile[0]).toBe('montres')
})
test('la deuxième version ne tombe que pour le coupable', () => {
  for (const p of allParties(c)) {
    const cards = deal(c, p)
    const broken = cards.filter((x) => x.id.startsWith('aveu-') && cards.some((b) => b.kind === 'constat' && clash(x, b) === 'oui')).map((x) => x.speaker)
    expect(broken).toEqual([intrigueOf(c, p).culprit])
  }
})

/** Relit une carte comme un joueur : les heures écrites, ramenées à l'heure du train. */
const HOURS: [RegExp, number][] = [[/deux heures/, 26], [/trois heures/, 27], [/quatre heures/, 28]]
const GARE = ['irma', 'lucien', 'nora']
function read({ text, speaker }: ShownCard): number {
  const first = HOURS.map(([word, hour]) => ({ at: text.search(word), hour })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at)[0].hour
  const onStation = text.includes('à ma montre') ? GARE.includes(speaker!) : text.includes('l\'heure de la gare')
  return onStation ? first - 1 : first
}
test('l’heure écrite et l’heure comptée par le jeu sont les mêmes', () => {
  for (const p of allParties(c)) for (const card of deal(c, p)) {
    if (!/^(dit|temoin|aveu|trace)-/.test(card.id)) continue
    expect([card.id, card.version, read(card)]).toEqual([card.id, card.version, Number(card.facts[0].from!.split(':')[0])])
  }
})
test('la carte des montres dit vrai, et chaque heure dit laquelle elle est', () => {
  const watches = c.cards.find((x) => x.id === 'montres')!.versions[0].text
  const [station, train] = watches.split('À l\'heure du train')
  for (const { id, name, mark } of c.suspects) {
    expect((GARE.includes(id) ? station : train)).toContain(name.split(' ')[0])
    const watch = GARE.includes(id) ? 'gare' : 'train'
    expect(mark).toEqual({ text: `montre : ${watch}`, short: watch })
  }
  for (const card of c.cards.filter((x) => /^(dit|temoin|aveu|trace)-/.test(x.id))) for (const v of card.versions) expect(v.text).toMatch(/à ma montre|l'heure de la gare|l'heure du train/)
})
test('un témoin ne parle jamais de lui, et chaque suspect témoigne une fois', () => {
  const seen = c.cards.filter((x) => x.id.startsWith('temoin-'))
  for (const x of seen) expect(x.id).not.toBe(`temoin-${x.speaker}`)
  expect(new Set(seen.map((x) => x.speaker)).size).toBe(5)
})
test('aucun lieu ne parle toujours du même suspect, et son heure ne suffit pas à innocenter', () => {
  const claims = new Map<string, Set<string>>(), texts = new Map<string, Set<string>>()
  for (const p of allParties(c)) {
    const cards = deal(c, p)
    const who = (id: string): string => id === intrigueOf(c, p).culprit ? 'coupable' : p.liars.includes(id) ? 'menteur' : 'honnete'
    for (const s of c.suspects) {
      const card = c.cards.find((x) => x.id === `aveu-${s.id}`)!
      const place = card.versions.find((v) => v.when!.tirage!.includes(p.draw!))!.facts[0].key.replace('lieu', 'trace')
      claims.set(place, (claims.get(place) ?? new Set()).add(s.id))
      const text = cards.find((x) => x.id === place)!.text
      texts.set(text, (texts.get(text) ?? new Set()).add(who(s.id)))
    }
  }
  expect([...claims.values()].map((x) => x.size >= 2)).toEqual(Array(5).fill(true))
  for (const seen of texts.values()) expect(seen.size).toBeGreaterThan(1)
})
test('chaque suspect a un secret à raconter', () => { for (const x of c.suspects) expect(x.secret).toBeTruthy() })
test('deux versions d’une carte se ressemblent', () => {
  for (const { id, pile, versions } of c.cards) {
    if (pile !== 'aveu') for (const a of versions) for (const b of versions) for (const [x, y] of [[a.text, b.text], [a.detail ?? '', b.detail ?? '']]) expect([id, Math.abs(x.length - y.length) <= 30]).toEqual([id, true])
  }
})
test('les écrits sur la méthode et le mobile ne nomment aucun suspect', () => {
  const names = c.suspects.flatMap((s) => s.name.split(' '))
  for (const card of c.cards.filter((x) => /^(ecrit|constat)-/.test(x.id))) for (const v of card.versions) for (const n of names) expect(`${v.text} ${v.detail ?? ''}`).not.toContain(n)
})
test('un joueur attentif s’en sort une fois sur deux', () => {
  const { resolue } = measure(c, PLAYERS.attentif, 3)
  expect(resolue).toBeGreaterThan(0.4)
  expect(resolue).toBeLessThan(0.75)
})
