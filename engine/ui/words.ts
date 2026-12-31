// SPDX-License-Identifier: GPL-3.0-or-later
import type { Axis, Case } from '../rules/types'
import type { Verdict } from '../rules/verdict'
import { HELLO, VERDICT_LINES, VERDICT_TITLES } from './bastiac'

const QUESTIONS: Record<Axis, string> = { qui: 'Qui ?', comment: 'Comment ?', pourquoi: 'Pourquoi ?' }

/** Ce que le jeu dit autour des cartes. Sans mots à elle, une enquête parle d'un meurtre et de menteurs. */
export function wordsOf(c: Case) {
  const own = c.mini ?? c.words
  const calm = c.words?.calm === true
  const total = c.suspects.length
  return {
    people: own?.people ?? 'suspects',
    hello: own?.hello ?? HELLO,
    role: own?.role ?? 'Tu secondes Judith Bastiac. Elle interroge les suspects et fouille les lieux avec toi. À toi de trier ce qui en sort, et de trouver ce qui se contredit.',
    rule: own?.rule ?? `Sur les ${total} suspects, ${total - c.liars - 1} disent la vérité. Les ${c.liars + 1} autres mentent, et l'un d'eux a tué. Une personne prise en défaut change de version : vérifie aussi la nouvelle. À la fin, dis qui, comment et pourquoi.`,
    /** Un rappel qui parle de menteurs : une enquête avec ses propres mots s'en passe. */
    trust: own === undefined && c.cards.some((x) => x.sure) ? ' Même un menteur dit vrai quand il parle des autres.' : '',
    question: (axis: Axis): string => own?.questions?.[axis] ?? QUESTIONS[axis],
    ending: (verdict: Verdict): string => (verdict === 'fragile' ? undefined : own?.ending[verdict]) ?? VERDICT_LINES[verdict],
    title: (verdict: Verdict): string => own && verdict === 'erreur' ? 'Mauvaise piste' : VERDICT_TITLES[verdict],
    liar: own?.liar ?? 'Ils ont menti, mais pas tué',
    epilogue: own?.epilogue,
    ...calm ? { verb: 'conclure', order: 'conclus', open: 'Conclure', submit: 'Je conclus', heading: 'Ta conclusion' }
      : { verb: 'accuser', order: 'accuse', open: 'Accuser', submit: 'J\'accuse', heading: 'Ton accusation' },
  }
}
