// SPDX-License-Identifier: GPL-3.0-or-later
import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { clarte } from '../cases/clarte/case'
import { disque } from '../cases/disque/case'
import { ecluse } from '../cases/ecluse/case'
import { levant } from '../cases/levant/case'
import { manoir } from '../cases/manoir/case'
import { emptyIdea, ideaToText, LONGEST, NAMES, notReady, textToIdea } from '../engine/rules/ideas'
import { searchCases } from '../engine/rules/search'

const ALL = [manoir, ecluse, levant, clarte, disque]
const find = (query: string) => searchCases(ALL, query).map((c) => c.id)

test('la recherche ignore les accents, les majuscules et l’ordre des mots', () => {
  expect(find('')).toEqual(['manoir', 'ecluse', 'levant', 'clarte', 'disque'])
  expect(find('  NUIT train')).toEqual(['levant'])
  expect(find('ecluse')).toEqual(['ecluse'])
  expect(find('1937')).toEqual(['levant'])
  expect(find('boite nuit 1988')).toEqual(['disque'])
  expect(find('zeppelin')).toEqual([])
})
test('la recherche ne lit ni les secrets ni les récits', () => {
  for (const c of ALL) for (const text of [...c.intrigues.map((x) => x.story), ...c.suspects.flatMap((x) => x.secret ?? [])]) expect(searchCases(ALL, text)).toEqual([])
})
test('une idée copiée se relit telle quelle, même au milieu d’un message', () => {
  const idea = { title: '', place: 'Un phare, 1962', victim: 'Le gardien', suspects: 'Trois marins', lie: 'La marée' }
  expect(textToIdea(ideaToText(idea))).toEqual(idea)
  expect(textToIdea(`Salut !\r\n${ideaToText(idea).replace(/ :/g, '\u00a0:').replace(/\n/g, '\r\n')}\r\nÀ toi`)).toEqual(idea)
  expect(textToIdea('Où et quand : ici : là')!.place).toBe('ici : là')
  expect([textToIdea('bonjour'), textToIdea(ideaToText(emptyIdea()))]).toEqual([undefined, undefined])
  expect(textToIdea(`Titre : ${'x'.repeat(999)}`)!.title.length).toBe(LONGEST)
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
test('une idée se propose quand ses cinq lignes sont remplies', () => {
  const idea = { title: 'Le phare', place: 'Un phare, 1962', victim: 'Le gardien', suspects: 'Trois marins', lie: 'La marée' }
  expect(notReady(idea)).toEqual([])
  expect(notReady({ ...idea, title: 'x'.repeat(81), victim: ' a \n ', lie: '' })).toEqual(['title', 'victim', 'lie'])
})
