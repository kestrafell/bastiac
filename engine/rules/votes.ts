// SPDX-License-Identifier: GPL-3.0-or-later
/** Les votes reçus : combien de fois 1, 2, 3, 4 et 5 étoiles. */
export type Votes = Record<string, number[]>

export interface Score { average: number; count: number }

/** Rien de reçu, ou une ligne abîmée : pas de moyenne. */
export function scoreOf(votes: Votes, key: string): Score | undefined {
  const counts = votes[key]
  if (!Array.isArray(counts) || counts.length !== 5 || !counts.every((n) => Number.isInteger(n) && n >= 0)) return undefined
  const count = counts.reduce((a, b) => a + b, 0)
  return count === 0 ? undefined : { count, average: counts.reduce((sum, n, i) => sum + n * (i + 1), 0) / count }
}

/** Chacun part avec cinq votes imaginaires à 3 étoiles : une seule bonne note ne suffit pas à prendre la tête. */
const HEAD_START = 5
const weight = (x?: Score): number => x ? (HEAD_START * 3 + x.average * x.count) / (HEAD_START + x.count) : 3

/** Les mieux notés d'abord. Sans vote, on reste au milieu, et l'ordre de la liste ne change pas. */
export const byScore = <T>(list: T[], votes: Votes, key: (x: T) => string): T[] => {
  const score = (x: T): number => weight(scoreOf(votes, key(x)))
  return [...list].sort((a, b) => score(b) - score(a))
}

export const scoreText = ({ average, count }: Score): string =>
  `★ ${average.toFixed(1).replace('.', ',')} sur 5, ${count} vote${count > 1 ? 's' : ''}`

/** Pourquoi cette note : des raisons toutes faites, pour qu'il n'y ait ni spam ni message à trier. Autant de bien que de mal. La même liste est dans `etoiles/commun.php`, sur le site. */
export const REASONS: Record<string, Record<string, string>> = {
  enquete: { histoire: 'Histoire prenante', indices: 'Indices malins', ambiance: 'Belle ambiance', rythme: 'Bon rythme',
    difficile: 'Trop difficile', facile: 'Trop facile', confus: 'Textes peu clairs', repetitif: 'Trop répétitif' },
  idee: { envie: 'Envie d\'y jouer', original: 'Original', vu: 'Déjà vu', flou: 'Pas assez clair' },
}
export const MOST_REASONS = 3
export const reasonsFor = (key: string): Record<string, string> => REASONS[key.split(':')[0]] ?? {}

/** Ne garde que des raisons connues, trois au plus. */
export const cleanReasons = (key: string, x: unknown): string[] =>
  Array.isArray(x) ? [...new Set(x)].filter((y): y is string => typeof y === 'string' && Object.hasOwn(reasonsFor(key), y)).slice(0, MOST_REASONS) : []

/** Les raisons les plus citées. `all` vient du site : tout ce qui est inconnu ou abîmé est ignoré. */
export function reasonText(all: unknown, key: string): string {
  const mine = (all as Record<string, Record<string, unknown>> | null | undefined)?.[key]
  if (!mine || typeof mine !== 'object') return ''
  const count = (id: string): number => Object.hasOwn(mine, id) && Number.isInteger(mine[id]) ? mine[id] as number : 0
  return Object.entries(reasonsFor(key)).filter(([id]) => count(id) > 0).sort(([a], [b]) => count(b) - count(a)).slice(0, MOST_REASONS)
    .map(([id, text]) => `${text} (${count(id)})`).join(', ')
}
