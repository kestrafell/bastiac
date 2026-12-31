// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import catalogue from '../cases/catalogue.json'
import { COUNTED, playOf } from '../engine/rules/plays'

test('chaque affaire du catalogue a son numéro au compteur', () => {
  expect(COUNTED).toEqual(expect.arrayContaining([...catalogue.cases, ...catalogue.minis]))
  expect(COUNTED.slice(0, 8)).toEqual(['manoir', 'ecluse', 'levant', 'clarte', 'galette', 'faute', 'sept', 'danse'])
})
test('l\'issue comptée suit le verdict', () =>
  expect((['resolue', 'intuition', 'fragile', 'erreur'] as const).map(playOf)).toEqual(['reussi', 'moitie', 'moitie', 'rate']))
