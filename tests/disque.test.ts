// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { disque as c } from '../cases/disque/case'
import { clash } from '../engine/rules/clash'
import { allParties, deal, intrigueOf, roleOf } from '../engine/rules/party'
import { start } from '../engine/rules/session'
import type { ShownCard } from '../engine/rules/types'
import { checkCase } from '../tools/case-linter/check'
import { measure } from './measure'
import { PLAYERS } from './players'
import { seeded } from './small-case'

test('« Le disque a sauté » passe le contrôle', () => expect(checkCase(c)).toEqual([]))
test('26 cartes à trier dans chaque partie, 14 puis 12', () => {
  for (const p of allParties(c)) expect([1, 2].map((n) => deal(c, p).filter((x) => x.pile === n).length)).toEqual([14, 12])
})
test('l\'essai des lampes arrive en tête, quel que soit le tirage', () => {
  for (const [i, p] of allParties(c).entries()) expect(start(c, p, seeded(i)).pile[0]).toBe('lampes')
})
test('deux suspects se font prendre deux fois, et la dernière version ne tombe que pour le coupable', () => {
  for (const p of allParties(c)) {
    const cards = deal(c, p), { culprit } = intrigueOf(c, p)
    const falls = (name: string) => cards.filter((x) => x.id.startsWith(name) && cards.some((b) => b.kind === 'constat' && clash(x, b) === 'oui')).map((x) => x.speaker)
    expect(falls('aveu-').sort()).toEqual([culprit, ...p.liars.filter((id) => roleOf(c, p, id) === 'double')].sort())
    expect(falls('dernier-')).toEqual([culprit])
  }
})
test('chaque cassette sert une fois, et une seule', () => {
  for (const p of allParties(c)) expect(deal(c, p).filter((x) => /^(aveu|dernier)-/.test(x.id)).map((x) => x.facts[0].key).sort()).toEqual(['lieu-cour', 'lieu-escalier', 'lieu-loge', 'lieu-parking', 'lieu-reserve'])
})
test('une nouvelle version ne dit jamais, par ses mots, si elle est vraie', () => {
  const said = new Map<string, Set<string>>()
  for (const p of allParties(c)) for (const x of deal(c, p).filter((y) => /^(aveu|dernier)-/.test(y.id))) said.set(x.text, (said.get(x.text) ?? new Set()).add(roleOf(c, p, x.speaker!)))
  expect(said.size).toBe(50)
  for (const [text, roles] of said) expect([text, roles.has('coupable') && roles.size > 1]).toEqual([text, true])
})

// Un joueur lit les cartes : la tenue à côté du nom, la lampe et la couleur vue dans le texte. Il doit arriver au même résultat que le jeu.
/** Ce que dit l'essai des lampes, recopié ici sans passer par le code de l'enquête. */
const SEEN: Record<string, Record<string, string>> = {
  rouge: { rouge: 'rouge', bleue: 'noir', noire: 'noir' },
  bleue: { rouge: 'noir', bleue: 'bleu', noire: 'noir' },
  blanche: { rouge: 'rouge', bleue: 'bleu', noire: 'blanc' },
}
const clothOf = (id: string): string => c.suspects.find((x) => x.id === id)!.mark!.text.replace('tenue : ', '')
const lampOf = ({ text }: ShownCard): string => /lumière noire/.test(text) ? 'noire' : /lampes? bleues?/.test(text) ? 'bleue' : /lampes? rouges?/.test(text) ? 'rouge' : expect.fail(text)
const colorOf = ({ text }: ShownCard): string => text.match(/en (rouge|bleu|noir|blanc)\b/)![1]
const possible = (who: string, card: ShownCard): boolean => SEEN[clothOf(who)][lampOf(card)] === colorOf(card)

test('les cartes écrites suffisent pour savoir qui ment', () => {
  for (const p of allParties(c)) {
    const cards = deal(c, p)
    const { culprit } = intrigueOf(c, p)
    for (const { id } of c.suspects) {
      expect([id, possible(id, cards.find((x) => x.id === `temoin-${id}`)!)]).toEqual([id, id !== culprit && !p.liars.includes(id)])
      for (const name of ['aveu', 'dernier']) {
        const claim = cards.find((x) => x.id === `${name}-${id}`)
        const holds = roleOf(c, p, id) === 'menteur' || (name === 'dernier' && id !== culprit)
        if (claim) expect([claim.id, possible(id, cards.find((x) => x.id === claim.facts[0].key.replace('lieu', 'trace'))!)]).toEqual([claim.id, holds])
      }
    }
  }
})
test('comparer les couleurs sans regarder la lampe trompe souvent', () => {
  let wrong = 0, all = 0
  for (const p of allParties(c)) for (const { id } of c.suspects) {
    const card = deal(c, p).find((x) => x.id === `temoin-${id}`)!
    all++
    if ((colorOf(card).slice(0, 4) === clothOf(id).slice(0, 4)) !== possible(id, card)) wrong++
  }
  expect(wrong / all).toBeGreaterThan(0.25)
})
test('un témoin ne parle jamais de lui, et chaque suspect témoigne une fois', () => {
  const seen = c.cards.filter((x) => x.id.startsWith('temoin-'))
  for (const x of seen) expect(x.id).not.toBe(`temoin-${x.speaker}`)
  expect(new Set(seen.map((x) => x.speaker)).size).toBe(5)
})
test('ce que montre une cassette ne dit jamais tout seul qui ment', () => {
  const texts = new Map<string, Set<string>>()
  for (const p of allParties(c)) {
    const cards = deal(c, p), { culprit } = intrigueOf(c, p)
    for (const x of cards.filter((y) => y.id.startsWith('trace-'))) texts.set(x.text, (texts.get(x.text) ?? new Set()).add(culprit))
  }
  expect(texts.size).toBe(20)
  for (const culprits of texts.values()) expect(culprits.size).toBe(5)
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
  console.log('attentif', resolue)
  expect(resolue).toBeGreaterThan(0.4)
  expect(resolue).toBeLessThan(0.75)
})
test('la tenue d’un témoin ne s’affiche pas quand il parle d’un autre', () => { for (const { mark } of c.suspects) expect(mark!.own).toBe(true) })
