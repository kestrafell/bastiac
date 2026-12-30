// SPDX-License-Identifier: GPL-3.0-or-later
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { ecluse } from '../cases/ecluse/case'
import { manoir } from '../cases/manoir/case'

describe.each([manoir, ecluse])('$id', (c) => {
const folder = new URL(`../cases/${c.id}/images/`, import.meta.url)

test('une couverture et un portrait par suspect, rien de plus', () => {
  expect(readdirSync(folder).sort()).toEqual(['couverture', ...c.suspects.map((x) => x.id)].map((x) => `${x}.webp`).sort())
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
