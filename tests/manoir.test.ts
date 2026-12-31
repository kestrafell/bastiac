// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { manoir } from '../cases/manoir/case'
import { checkCase } from '../tools/case-linter/check'
import { confront, start } from '../engine/rules/session'
import { measure } from './measure'
import { PLAYERS } from './players'

test('le manoir passe le contrôle', () => expect(checkCase(manoir)).toEqual([]))
test('48 textes et 6 intrigues', () => {
  expect(manoir.cards.flatMap((c) => c.versions).length).toBe(48)
  expect(manoir.intrigues.length).toBe(6)
})
test('deux versions d’une carte se ressemblent : longueur, titre, détail', () => {
  for (const { id, versions } of manoir.cards) {
    if (versions.length < 2) continue
    const [a, b] = versions
    expect([id, a.detail === undefined]).toEqual([id, b.detail === undefined])
    for (const [x, y] of [[a.text, b.text], [a.detail ?? '', b.detail ?? '']]) {
      expect([id, Math.abs(x.length - y.length) <= 30]).toEqual([id, true])
    }
  }
})
test('les écrits sur la méthode et le mobile ne nomment aucun suspect', () => {
  const names = manoir.suspects.flatMap((s) => s.name.split(' ')).filter((n) => n !== 'Sauvaire')
  for (const card of manoir.cards.filter((c) => /^(ecrit|constat)-/.test(c.id))) {
    for (const v of card.versions) for (const n of names) expect(`${v.text} ${v.detail ?? ''}`).not.toContain(n)
  }
})
test('un joueur attentif s’en sort une fois sur deux', () => {
  const { resolue } = measure(manoir, PLAYERS.attentif, 60)
  expect(resolue).toBeGreaterThan(0.45)
  expect(resolue).toBeLessThan(0.75)
})
test('une déclaration contre l’aveu de la même personne ne coûte rien', () => {
  const p = { intrigue: 'heritier', liars: ['solange', 'nadia'] }
  const s = { ...start(manoir, p, Math.random), pile: ['aveu-victor'], board: ['dit-victor'] }
  expect(confront(manoir, s, 'aveu-victor', 'dit-victor').result).toBe('personne')
})
