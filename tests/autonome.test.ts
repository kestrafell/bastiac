// SPDX-License-Identifier: GPL-3.0-or-later
import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { clash } from '../engine/rules/clash'
import { allParties, deal } from '../engine/rules/party'
import { contradictionOf, pairKey } from '../engine/rules/session'
import type { Case } from '../engine/rules/types'
import { axesOf } from '../engine/rules/verdict'

const CASES = Object.entries(import.meta.glob<Record<string, Case>>(['../cases/*/case.ts', '../minis/*/case.ts'], { eager: true }))
  .map(([path, all]) => ({ id: path.split('/')[2], folder: path.slice(3, -'/case.ts'.length), c: Object.values(all)[0] }))
/** Tout ce qu'un joueur peut lire dans une enquête. */
const words = (x: unknown): string[] => typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(words) : []
const plain = (x: string): string => ` ${x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `

test('une enquête ne cite aucune autre enquête, ni ses personnages', () => {
  for (const { id, c } of CASES) {
    const all = plain(words(c).join(' '))
    // Un titre fait de mots courants, comme « Le manoir », peut se lire ailleurs sans renvoyer à l'enquête.
    for (const other of CASES.filter((x) => x.id !== id)) for (const { name } of other.c.suspects) expect([id, name, all.includes(plain(name))]).toEqual([id, name, false])
    expect([id, /autres? enquêtes?|ce qui change|contrairement|d.habitude|cette fois.ci/i.exec(words(c).join(' '))?.[0]]).toEqual([id, undefined])
  }
})
test('une enquête n’emprunte rien au dossier d’une autre', () => {
  for (const { id, folder } of CASES) {
    const from = [...readFileSync(`${folder}/case.ts`, 'utf8').matchAll(/from '([^']+)'/g)].map((x) => x[1])
    expect([id, from.filter((x) => !x.startsWith('../../engine/'))]).toEqual([id, []])
  }
})
test('une enquête présente ses suspects et montre chacun d’eux', () => {
  for (const { id, folder, c } of CASES) {
    const images = readdirSync(`${folder}/images`)
    for (const x of c.suspects) expect([id, x.who.length > 0, images.includes(`${x.id}.webp`)]).toEqual([id, true, true])
    expect([id, images.includes('couverture.webp'), /Bastiac/.test(c.intro)]).toEqual([id, true, true])
  }
})
test('dans chaque affaire, chaque contradiction est annoncée, chaque question se prouve, et les textes restent courts', () => {
  for (const { id, c } of CASES) for (const p of allParties(c)) {
    const cards = deal(c, p)
    const found = cards.flatMap((a, i) => cards.slice(i + 1).filter((b) => clash(a, b) === 'oui').map((b) => [a, b]))
    // Deux cartes toujours vraies ne se contredisent jamais, et aucune paire n'est oubliée.
    expect([id, found.filter((x) => x.every((y) => y.kind === 'constat' || y.sure)).map(([a, b]) => pairKey(a.id, b.id))]).toEqual([id, []])
    expect([id, found.filter(([a, b]) => !contradictionOf(c, a.id, b.id)).map(([a, b]) => pairKey(a.id, b.id))]).toEqual([id, []])
    const proven = found.map(([a, b]) => contradictionOf(c, a.id, b.id)?.proves)
    expect([id, axesOf(c).filter((axis) => !proven.includes(axis))]).toEqual([id, []])
    expect([id, cards.filter((x) => Math.max(x.text.length, x.detail?.length ?? 0) > 200).map((x) => x.id)]).toEqual([id, []])
  }
})
