// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import type { Case, Sound } from '../engine/rules/types'
import { NOISES, type Noise } from '../engine/ui/noises'
import { RATE, wave } from '../engine/ui/sound'

const ALL: Noise[] = ['glisse', 'epingle', 'trouve', 'rate', 'fin']
const FROM = Object.keys(NOISES) as Sound[]
const CASES = Object.values(import.meta.glob<Record<string, Case>>(['../cases/*/case.ts', '../minis/*/case.ts'], { eager: true })).map((x) => Object.values(x)[0])

test('les bruits sont courts, discrets, et ne claquent pas', () => {
  for (const from of FROM) for (const kind of ALL) {
    const x = wave(from, kind)
    const name = `${from} ${kind}`
    const top = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    expect([name, x.every(Number.isFinite), top > .1 && top < .8, x.length <= 2 * RATE]).toEqual([name, true, true, true])
    expect([name, Math.abs(x[0]) < .001, Math.abs(x.at(-1)!) < .001]).toEqual([name, true, true])
  }
})
test('chaque enquête a sa matière à elle', () => {
  expect(CASES.map((c) => c.sound).sort()).toEqual([...FROM].sort())
})
test('une erreur s’entend sur un petit haut-parleur', () => {
  // Il ne rend presque rien sous 300 Hz : on compare avant et après l'avoir coupé.
  for (const from of FROM) {
    const x = wave(from, 'rate')
    let low = 0, all = 0, kept = 0
    for (const v of x) { low += .042 * (v - low); all += v * v; kept += (v - low) ** 2 }
    expect([from, kept / all > .15]).toEqual([from, true])
  }
})
