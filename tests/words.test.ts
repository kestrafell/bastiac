// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { allParties } from '../engine/rules/party'
import { ideaToText, textToIdea } from '../engine/rules/ideas'
import { confront, start } from '../engine/rules/session'
import type { Case } from '../engine/rules/types'
import { axesOf, judge } from '../engine/rules/verdict'
import { wordsOf } from '../engine/ui/words'
import { checkCase } from '../tools/case-linter/check'
import { seeded, smallCase } from './small-case'

/** Une lettre retrouvée : personne n'est mort, personne ne ment, et l'on demande seulement de qui elle est. */
const letter: Case = {
  ...structuredClone(smallCase), id: 'lettre', methods: [], motives: [],
  cards: structuredClone(smallCase.cards).filter((x) => !/^[ec][mw]/.test(x.id)),
  contradictions: structuredClone(smallCase.contradictions).filter((x) => !/^[ec][mw]/.test(x.cards[0])),
  words: { people: 'voisins', calm: true, hello: '« Personne n\'est mort. Profites-en. »', rule: 'Personne ne ment. Trois personnes se trompent.',
    questions: { qui: 'De qui est la lettre ?' }, ending: { erreur: '« Non. »', intuition: '« Oui, mais prouve-le. »', resolue: '« C\'est ça. »' } },
}

test('une enquête sans mort, sans menteur et sans mobile passe le contrôle', () => expect(checkCase(letter)).toEqual([]))
test('elle se joue et se gagne, avec une seule question', () => {
  expect(axesOf(letter)).toEqual(['qui'])
  const p = allParties(letter)[0]
  let s = { ...start(letter, p, seeded(1)), pile: ['f0'], board: ['d0'] }
  s = confront(letter, s, 'f0', 'd0').state
  s = confront(letter, { ...s, pile: ['r0'], board: ['v0'] }, 'r0', 'v0').state
  expect(judge(letter, s, { qui: 's0', comment: '', pourquoi: '' }).verdict).toBe('resolue')
})
test('le jeu n\'y parle ni de meurtre, ni de menteur, ni d\'accusation', () => {
  const w = wordsOf(letter)
  const all = [w.people, w.hello, w.role, w.rule, w.trust, w.question('qui'), w.verb, w.order, w.open, w.submit, w.heading, ...(['resolue', 'intuition', 'fragile', 'erreur'] as const).flatMap((x) => [w.title(x), w.ending(x)])].join(' ')
  expect(all).not.toMatch(/tué|menteur|mentent|accus|judiciaire|juge/i)
  expect(wordsOf(smallCase).rule).toContain('a tué')
})
test('quand aucun innocent ne ment ni ne se trompe, une enquête doit écrire ses mots', () => {
  expect(checkCase({ ...letter, liars: 0, words: undefined }).map((x) => x.message).join()).toContain('words')
})
test('une idée partagée avec les anciens noms de lignes se relit', () => {
  const idea = { title: '', place: '', victim: 'Un vol', suspects: 'Trois marins', lie: 'La marée' }
  expect(textToIdea('La victime : Un vol\nLes suspects : Trois marins\nLe mensonge : La marée')).toEqual(idea)
  expect(textToIdea(ideaToText(idea))).toEqual(idea)
})
