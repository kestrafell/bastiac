// SPDX-License-Identifier: GPL-3.0-or-later
import { readJson, writeJson } from './save'
import { scoreOf, type Votes } from '../rules/votes'
import bundled from '../../votes/votes.json'

/** L'adresse qui reçoit les votes, écrite dans index.html. Vide : le jeu n'envoie et ne demande rien. */
export const SERVICE = document.querySelector<HTMLMetaElement>('meta[name="votes"]')?.content ?? ''

const RECEIVED = 'bastiac.votes'
const SENT = 'bastiac.envoyees'
interface Sent { token: string; note: number }

const clean = (x: unknown): Votes => !x || typeof x !== 'object' ? {}
  : Object.fromEntries(Object.entries(x as Votes).filter(([key]) => scoreOf(x as Votes, key)))

/** Les derniers votes lus en ligne, sinon ceux livrés avec le jeu. */
export function votes(): Votes {
  const last = readJson(RECEIVED)
  return last === null ? clean(bundled) : clean(last)
}

function sentAll(): Record<string, Sent> {
  const all = readJson(SENT)
  return all && typeof all === 'object' ? all as Record<string, Sent> : {}
}
/** La note que les autres voient déjà. Zéro : aucune. */
export const sentNote = (key: string): number => Number(sentAll()[key]?.note) || 0

async function ask(body?: URLSearchParams): Promise<boolean> {
  try {
    const answer = await fetch(SERVICE, { method: body ? 'POST' : 'GET', body, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout(10_000) })
    if (!answer.ok) return false
    writeJson(RECEIVED, clean(await answer.json()))
    return true
  } catch {
    return false
  }
}

export const refresh = (): Promise<boolean> => ask()

/** Le numéro est gardé avant l'envoi : une note envoyée deux fois ne compte qu'une fois. */
export async function send(key: string, note: number): Promise<boolean> {
  const before = sentAll()[key]
  const token = /^[0-9a-f]{32}$/.test(before?.token) ? before.token
    : [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('')
  writeJson(SENT, { ...sentAll(), [key]: { token, note: sentNote(key) } })
  const ok = await ask(new URLSearchParams({ k: key, n: String(note), t: token }))
  if (ok) writeJson(SENT, { ...sentAll(), [key]: { token, note } })
  return ok
}
