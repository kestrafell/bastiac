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
