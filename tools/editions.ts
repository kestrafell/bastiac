// SPDX-License-Identifier: GPL-3.0-or-later
// L'empreinte de ce qui se joue : les cartes, leurs faits, les solutions. Corriger une faute ne la change pas.
// Quand elle change, l'édition doit augmenter : sinon, des parties en cours deviendraient fausses.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Case } from '../engine/rules/types'
import { FOLDERS, readCase } from './catalogue'

const FILE = fileURLToPath(new URL('../cases/editions.json', import.meta.url))
type Known = Record<string, { version: number; print: string }>
export const known = (): Known => JSON.parse(readFileSync(FILE, 'utf8')) as Known

export const printOf = (c: Case): string => createHash('sha256').update(JSON.stringify([
  c.liars, c.twice, c.draws, c.leads?.free, c.leads?.list.map((x) => [x.id, x.cards]), c.suspects.map((x) => x.id), c.methods.map((x) => x.id), c.motives.map((x) => x.id),
  c.cards.map((x) => [x.id, x.kind, x.speaker, x.sure, x.pile, x.first, x.versions.map((v) => [v.id, v.when, v.facts])]),
  c.contradictions.map((x) => [x.cards, x.opens, x.clears, x.proves]), c.replies?.map((x) => [x.cards, x.free]),
  c.intrigues.map((x) => [x.id, x.culprit, x.method, x.motive, x.liars]),
])).digest('hex').slice(0, 16)

export function problemWith(c: Case, all: Known): string | undefined {
  const before = all[c.id]
  if (!before) return `${c.title} : nouvelle enquête, à enregistrer avec « npm run editions ».`
  if (printOf(c) !== before.print && c.version <= before.version) return `${c.title} : ses cartes ou ses solutions ont changé. Passe « version » à ${before.version + 1}, écris « news », puis lance « npm run editions ».`
  if (printOf(c) !== before.print || c.version !== before.version) return `${c.title} : édition ${c.version} à enregistrer avec « npm run editions ».`
  return undefined
}

/** Enregistre les éditions, sauf celles qui ont changé sans changer de numéro. */
export async function record(): Promise<void> {
  const all = known()
  for (const c of await Promise.all(FOLDERS.map(readCase))) {
    if (all[c.id] && printOf(c) !== all[c.id].print && c.version <= all[c.id].version) { console.error(problemWith(c, all)); process.exitCode = 1; continue }
    all[c.id] = { version: c.version, print: printOf(c) }
  }
  writeFileSync(FILE, `${JSON.stringify(all, null, 2)}\n`)
}
