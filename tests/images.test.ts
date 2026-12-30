// SPDX-License-Identifier: GPL-3.0-or-later
import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { manoir } from '../cases/manoir/case'

const folder = new URL('../cases/manoir/images/', import.meta.url)

test('une couverture et un portrait par suspect, rien de plus', () => {
  expect(readdirSync(folder).sort()).toEqual(['couverture', ...manoir.suspects.map((x) => x.id)].map((x) => `${x}.webp`).sort())
})

test('les portraits ont le même cadrage, pour qu\'aucun n\'accuse', () => {
  const sizes = manoir.suspects.map(({ id }) => {
    const data = readFileSync(new URL(`${id}.webp`, folder))
    // Le format étendu range la taille ailleurs, moins un.
    return data.subarray(12, 16).toString() === 'VP8X'
      ? [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1] : [data.readUInt16LE(26), data.readUInt16LE(28)]
  })
  expect(new Set(sizes.map(String))).toEqual(new Set(['240,240']))
})
