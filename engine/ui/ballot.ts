// SPDX-License-Identifier: GPL-3.0-or-later
import { NAMES, type Idea } from '../rules/ideas'
import { isIdea, readJson, SENT, writeJson } from './save'
import { reasonText, scoreOf, type Votes } from '../rules/votes'
import bundled from '../../votes/votes.json'

/** L'adresse qui reçoit les votes, écrite dans index.html. Vide : le jeu n'envoie et ne demande rien. */
export const SERVICE = document.querySelector<HTMLMetaElement>('meta[name="votes"]')?.content ?? ''

const RECEIVED = 'bastiac.votes'
const ONLINE = 'bastiac.idees-en-ligne'
const IDEAS_URL = SERVICE && new URL('idees.php', SERVICE).href
interface Sent { token: string; note: number; why?: string }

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
/** Ce qu'on dit d'une enquête ou d'une idée, le plus cité d'abord. */
export const opinion = (key: string): string => reasonText((readJson(RECEIVED) as { avis?: unknown } | null ?? bundled as { avis?: unknown }).avis, key)

/** La note que les autres voient déjà. Zéro : aucune. */
export const sentNote = (key: string): number => Number(sentAll()[key]?.note) || 0
export const sentWhy = (key: string): string => sentAll()[key]?.why ?? ''

const reach = (url: string, body?: URLSearchParams): Promise<Response> =>
  fetch(url, { method: body ? 'POST' : 'GET', body, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout(10_000) })
const newToken = (): string => [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('')

/** Combien de notes sont parties : un total demandé avant ne doit pas effacer la réponse. */
let posted = 0

async function ask(body?: URLSearchParams): Promise<boolean> {
  const before = posted
  try {
    const answer = await reach(SERVICE, body)
    if (!answer.ok) return false
    const got = await answer.json() as { avis?: unknown }
    const totals = { ...clean(got), avis: got?.avis }
    if (body) posted++
    if (body || posted === before) writeJson(RECEIVED, totals)
    return true
  } catch {
    return false
  }
}

/** Le numéro est gardé avant l'envoi : une note envoyée deux fois ne compte qu'une fois. */
export async function send(key: string, note: number, reasons: string[] = []): Promise<boolean> {
  const before = sentAll()[key]
  const why = [...reasons].sort().join()
  const token = /^[0-9a-f]{32}$/.test(before?.token) ? before.token : newToken()
  writeJson(SENT, { ...sentAll(), [key]: { token, note: sentNote(key), why: sentWhy(key) } })
  const ok = await ask(new URLSearchParams({ k: key, n: String(note), t: token, r: why }))
  if (ok) writeJson(SENT, { ...sentAll(), [key]: { token, note, why } })
  return ok
}

/** Une idée ouverte au vote, livrée avec le jeu ou publiée en ligne. */
export type Shared = Idea & { id: string; author?: string }

/** Les idées publiées, telles qu'on les a lues la dernière fois. */
export function onlineIdeas(): Shared[] {
  const all = readJson(ONLINE)
  return Array.isArray(all) ? all.filter((x): x is Shared => isIdea(x) && /^[a-z0-9-]{1,60}$/.test(x.id) && ['string', 'undefined'].includes(typeof (x as Shared).author)) : []
}
async function refreshIdeas(): Promise<boolean> {
  try {
    const answer = await reach(IDEAS_URL)
    const all: unknown = answer.ok && await answer.json()
    if (!Array.isArray(all)) return false
    writeJson(ONLINE, all)
    return true
  } catch {
    return false
  }
}

const REFUSED: Record<number, string> = {
  400: 'Une ligne est trop courte, trop longue ou illisible. Corrige-la, puis réessaie.',
  422: 'Une idée ne peut contenir ni lien, ni adresse, ni nom de site. Retire-les, puis réessaie.',
  429: 'Deux idées sont déjà parties aujourd\'hui depuis cette connexion. Celle-ci reste ici, propose-la demain.',
  503: 'La boîte est pleine pour le moment. Ton idée reste ici, réessaie dans quelques jours.',
}
/** Propose une idée. Rend le motif du refus, ou rien si elle est partie. Le même numéro renvoyé ne compte qu'une fois. */
export async function propose(idea: Idea, token: string, author: string, from = ''): Promise<string | undefined> {
  try {
    const answer = await reach(IDEAS_URL, new URLSearchParams({ t: token, author, from, ...Object.fromEntries(NAMES.map((x) => [x, idea[x]])) }))
    return answer.ok ? undefined : REFUSED[answer.status] ?? 'Le site ne peut pas la recevoir pour l\'instant. Elle reste ici, réessaie plus tard.'
  } catch {
    return 'L\'idée n\'est pas partie. Vérifie ta connexion, puis réessaie.'
  }
}
const UNSENT: Record<number, string> = {
  400: 'Le site n\'a pas pu lire ce message. Raccourcis-le, puis réessaie.',
  422: 'Ce message contient un lien ou une adresse. Retire-les, puis réessaie.',
  429: 'Cinq messages sont déjà partis aujourd\'hui depuis cette connexion. Merci ! Réessaie demain, ou écris-nous un courriel.',
  503: 'La boîte est pleine pour le moment. Écris-nous plutôt un courriel.',
}
/** Rapporte un problème. Rend le motif du refus, ou rien s'il est parti. Le même numéro renvoyé ne compte qu'une fois. */
export async function sendReport(token: string, fields: Record<string, string>): Promise<string | undefined> {
  try {
    const answer = await reach(new URL('problemes.php', SERVICE).href, new URLSearchParams({ t: token, ...fields }))
    return answer.ok ? undefined : UNSENT[answer.status] ?? 'Le site ne peut pas le recevoir pour l\'instant. Réessaie plus tard, ou écris-nous un courriel.'
  } catch {
    return 'Le message n\'est pas parti. Vérifie ta connexion, puis réessaie.'
  }
}
export { newToken }

/** On ne redemande pas avant cinq minutes. */
const FRESH = 5 * 60_000
let last = -Infinity
let running: Promise<boolean> | undefined

/** Charge les étoiles et les idées. Appelé quand on ouvre le catalogue ou les idées. Rien à faire : rien. Sinon, dit si le site a répondu. */
export async function sync(): Promise<boolean | undefined> {
  if (SERVICE === '' || performance.now() - last < FRESH) return undefined
  running ??= Promise.all([ask(), refreshIdeas()]).then((all) => {
    running = undefined
    const ok = all.every(Boolean)
    if (ok) last = performance.now()
    return ok
  })
  return running
}
