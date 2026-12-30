// SPDX-License-Identifier: GPL-3.0-or-later
import { parseCode } from '../rules/party'
import { cardsOf, CREDIBILITY, LATER, type Session } from '../rules/session'
import type { Case } from '../rules/types'

/** Une partie en cours par enquête. */
const keyOf = (c: Case): string => `bastiac.partie.${c.id}`
/** L'ancienne clé, quand il n'y avait qu'une enquête. */
const OLD = 'bastiac.partie'
const SOLVED = 'bastiac.resolues'
const TRIED = 'bastiac.essai'

/** L'essai guidé ne s'impose qu'une fois. */
export function trialDone(): boolean {
  try { return localStorage.getItem(TRIED) !== null } catch { return false }
}

export function markTrial(): void {
  try { localStorage.setItem(TRIED, 'fait') } catch { /* Navigation privée. */ }
}

export function save(c: Case, s: Session): void {
  try { localStorage.setItem(keyOf(c), JSON.stringify(s)) } catch { /* Navigation privée : on joue sans sauvegarde. */ }
}

export function forget(c: Case): void {
  try {
    localStorage.removeItem(keyOf(c))
    if (read(c, OLD)) localStorage.removeItem(OLD)
  } catch { /* Rien à oublier. */ }
}

/** Les intrigues résolues d'une enquête. Ce qui n'existe pas ou plus ne compte pas. */
export function solved(c: Case): string[] {
  const all = readSolved()[c.id]
  return Array.isArray(all) ? c.intrigues.map((i) => i.id).filter((id) => all.includes(id)) : []
}

export function addSolved(c: Case, intrigue: string): void {
  try { localStorage.setItem(SOLVED, JSON.stringify({ ...readSolved(), [c.id]: [...new Set([...solved(c), intrigue])] })) } catch { /* Navigation privée. */ }
}

function readSolved(): Record<string, unknown> {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(SOLVED) ?? '{}')
    return all && typeof all === 'object' ? all as Record<string, unknown> : {}
  } catch {
    return {}
  }
}

/** Une sauvegarde abîmée, ou d'une autre version, ne vaut rien. */
export function load(c: Case): Session | undefined {
  return read(c, keyOf(c)) ?? read(c, OLD)
}

function read(c: Case, key: string): Session | undefined {
  try {
    const s = JSON.parse(localStorage.getItem(key) ?? 'null') as Session | null
    return s && isWhole(c, s) ? s : undefined
  } catch {
    return undefined
  }
}

function isWhole(c: Case, s: Session): boolean {
  if (typeof s.code !== 'string' || !parseCode(c, s.code)) return false
  if (![s.pile, s.second, s.board, s.archive, s.tried, s.found].every((x) => Array.isArray(x) && x.every((y) => typeof y === 'string'))) return false
  if (!Number.isInteger(s.credibility) || s.credibility < 0 || s.credibility > CREDIBILITY || s.over !== (s.credibility === 0)) return false
  if (!Number.isInteger(s.later) || s.later < 0 || s.later > LATER) return false
  const cards = cardsOf(c, s)
  const held = [...s.pile, ...s.second, ...s.board, ...s.archive]
  // Chaque carte est à un seul endroit. Seul un aveu peut manquer.
  return new Set(held).size === held.length && held.every((id) => cards.has(id))
    && [...cards.values()].every((card) => card.pile === 'aveu' || held.includes(card.id))
}
