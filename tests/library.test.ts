// SPDX-License-Identifier: GPL-3.0-or-later
import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { ecluse } from '../cases/ecluse/case'
import { levant } from '../cases/levant/case'
import { manoir } from '../cases/manoir/case'
import { drawField, drawIdea, emptyIdea, ideaToText, LONGEST, NAMES, textToIdea } from '../engine/rules/ideas'
import { searchCases } from '../engine/rules/search'
import { seeded } from './small-case'

const ALL = [manoir, ecluse, levant]
const find = (query: string) => searchCases(ALL, query).map((c) => c.id)

test('la recherche ignore les accents, les majuscules et l’ordre des mots', () => {
  expect(find('')).toEqual(['manoir', 'ecluse', 'levant'])
  expect(find('  LUXE train')).toEqual(['levant'])
  expect(find('ecluse')).toEqual(['ecluse'])
  expect(find('1934')).toEqual(['levant'])
  expect(find('zeppelin')).toEqual([])
})
test('la recherche ne lit ni les secrets ni les récits', () => {
  for (const c of ALL) for (const text of [...c.intrigues.map((x) => x.story), ...c.suspects.flatMap((x) => x.secret ?? [])]) expect(searchCases(ALL, text)).toEqual([])
})
test('une idée copiée se relit telle quelle, même au milieu d’un message', () => {
  const idea = drawIdea(seeded(4))
  expect(textToIdea(ideaToText(idea))).toEqual(idea)
  expect(textToIdea(`Salut !\r\n${ideaToText(idea).replace(/ :/g, '\u00a0:').replace(/\n/g, '\r\n')}\r\nÀ toi`)).toEqual(idea)
  expect(textToIdea('Où et quand : ici : là')!.place).toBe('ici : là')
  expect([textToIdea('bonjour'), textToIdea(ideaToText(emptyIdea()))]).toEqual([undefined, undefined])
  expect(textToIdea(`Titre : ${'x'.repeat(999)}`)!.title.length).toBe(LONGEST)
})
test('tirer au sort change toujours la ligne', () => {
  for (let i = 0; i < 50; i++) { const rng = seeded(i); const one = drawField('lie', '', rng); expect(drawField('lie', one, rng)).not.toBe(one) }
})
test('chaque idée du dépôt se relit et garde sa forme', () => {
  const files = readdirSync('ideas').filter((x) => x.endsWith('.txt'))
  expect(files.length).toBeGreaterThan(0)
  for (const x of files) {
    const text = readFileSync(`ideas/${x}`, 'utf8')
    const idea = textToIdea(text)!
    expect([x, ideaToText(idea)]).toEqual([x, text.trim()])
    expect(NAMES.filter((n) => idea[n]).length).toBeGreaterThanOrEqual(3)
  }
})
