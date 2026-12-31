// SPDX-License-Identifier: GPL-3.0-or-later
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { clarte } from '../cases/clarte/case'
import { ecluse } from '../cases/ecluse/case'
import { levant } from '../cases/levant/case'
import { manoir } from '../cases/manoir/case'
import { danse } from '../minis/danse/case'
import { faute } from '../minis/faute/case'
import { sept } from '../minis/sept/case'
import { galette } from '../minis/galette/case'

describe.each([manoir, ecluse, levant, clarte, galette, faute, sept, danse])('$id', (c) => {
const folder = new URL(`../${c.mini ? 'minis' : 'cases'}/${c.id}/images/`, import.meta.url)

test('une couverture et un portrait par suspect, rien de plus', () => {
  const own = readdirSync(folder).filter((x) => x.startsWith('bastiac'))
  // Une enquête peut avoir sa Bastiac : alors il faut ses deux visages.
  expect([[], ['bastiac-sourire.webp', 'bastiac.webp']]).toContainEqual(own.sort())
  expect(readdirSync(folder).filter((x) => !own.includes(x)).sort()).toEqual(['couverture', ...c.suspects.map((x) => x.id)].map((x) => `${x}.webp`).sort())
})

test('les portraits ont le même cadrage, pour qu\'aucun n\'accuse', () => {
  const sizes = c.suspects.map(({ id }) => {
    const data = readFileSync(new URL(`${id}.webp`, folder))
    // Le format étendu range la taille ailleurs, moins un.
    return data.subarray(12, 16).toString() === 'VP8X'
      ? [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1] : [data.readUInt16LE(26), data.readUInt16LE(28)]
  })
  expect(new Set(sizes.map(String))).toEqual(new Set(['240,240']))
})
})

/** Le contraste entre deux couleurs, selon les règles d'accessibilité du web. */
function contrast(a: string, b: string): number {
  const light = (hex: string): number => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0)
  const [x, y] = [light(a), light(b)].sort((m, n) => n - m)
  return (x + .05) / (y + .05)
}

test('les couleurs d’une enquête restent lisibles', () => {
  for (const { look } of [manoir, ecluse, levant, clarte, galette, faute, sept, danse]) {
    if (!look) continue
    for (const ground of [look.paper, look.white]) {
      expect(contrast(look.lead, ground)).toBeGreaterThan(7)
      expect(contrast(look.soft, ground)).toBeGreaterThan(4.5)
      expect(contrast(look.edge, ground)).toBeGreaterThan(3)
      expect(contrast(look.accent, ground)).toBeGreaterThan(4.5)
    }
  }
})

test('l’introduction dit au joueur qu’il est là', () => {
  for (const { id, intro } of [manoir, ecluse, levant, clarte, galette, faute, sept, danse]) expect([id, /\b(tu|toi)\b/i.test(intro) && intro.includes('Bastiac')]).toEqual([id, true])
})
