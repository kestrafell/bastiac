// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { RATE, wave, type Noise } from '../engine/ui/sound'

const ALL: Noise[] = ['glisse', 'epingle', 'trouve', 'rate', 'fin']

test('les bruits sont courts, discrets, et ne claquent pas', () => {
  for (const name of ALL) {
    const x = wave(name)
    const top = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    expect([name, x.every(Number.isFinite), top > .1 && top < .4, x.length <= 2 * RATE]).toEqual([name, true, true, true])
    expect([name, Math.abs(x[0]) < .001, Math.abs(x.at(-1)!) < .001]).toEqual([name, true, true])
  }
})
