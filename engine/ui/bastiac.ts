// SPDX-License-Identifier: GPL-3.0-or-later
import type { Verdict } from '../rules/verdict'

/** Judith Bastiac parle peu, et ne donne jamais d'indice : rien ici ne dépend de la solution avant le verdict. */
export const HELLO = '« Personne ne sort d\'ici. À toi de trouver qui a tué. »'

export const WRONG_LINES = [
  '« Et alors ? Les deux peuvent être vraies. »',
  '« Je ne vois pas ce qui te gêne. Montre-moi une phrase qui dément l\'autre. »',
  '« Relis. Lentement. »',
]
/** Quand il n'y a ni crime ni menteur : elle dit pourquoi, sans se moquer. */
export const WRONG_CALM = [
  '« Les deux peuvent être vraies en même temps. Cherche deux phrases qui ne tiennent pas ensemble. »',
  '« Je vois le lien. Mais un lien n\'est pas une contradiction. »',
  '« Relis. Lentement. »',
]
/** Après une erreur déjà payée, quand seule l'heure sépare les deux cartes. */
export const TIME_LINE = '« Relis les heures. Ces deux cartes ne parlent pas du même moment. »'
export const OVER_LINE = '« Ça suffit. Tu as fatigué tout le monde. Donne-moi un nom. »'

export const VERDICT_LINES: Record<Verdict, string> = {
  resolue: '« Rien à ajouter. C\'est rare. »',
  intuition: '« Tu as raison. Le juge, lui, voudra des preuves. »',
  fragile: '« C\'est la bonne personne. Le reste ne tient pas debout. »',
  erreur: '« Tu viens d\'accuser quelqu\'un qui n\'a tué personne. »',
}
export const VERDICT_TITLES: Record<Verdict, string> = {
  resolue: 'Affaire résolue', intuition: 'Bonne intuition', fragile: 'Dossier fragile', erreur: 'Erreur judiciaire',
}
