// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { reportText, reportTitle } from '../engine/rules/report'

const place = { where: 'Pendant la partie', card: 'Le rabat', screen: '390 × 844', browser: 'Un navigateur' }

test('un problème dit l’affaire, l’édition et l’écran', () => {
  expect(reportText('indice', ' Le rabat est collé. ', place, { title: 'La faute', version: 3 })).toBe(
    'Problème : Un indice faux ou injuste\nAffaire : La faute, édition 3\nÉcran : Pendant la partie\nCarte : Le rabat\nAppareil : 390 × 844, Un navigateur\n\nLe rabat est collé.')
  expect(reportTitle('indice', { title: 'La faute' })).toBe('Bastiac, problème : un indice faux ou injuste (La faute)')
})
test('hors d’une affaire, on n’en invente pas', () => {
  const text = reportText('blocage', '', { ...place, card: undefined, where: 'L\'étagère' })
  expect(text).not.toMatch(/Affaire|Carte|undefined/)
  expect(text).toContain('(sans détail)')
})
