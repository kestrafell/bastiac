// SPDX-License-Identifier: GPL-3.0-or-later
import { clash } from './clash'
import { deal, parseCode, partyCode } from './party'
import type { Case, Contradiction, Lead, Party, ShownCard } from './types'

export const PLACES = 6
export const CREDIBILITY = 9
export const WRONG = 3
/** Reprendre une carte archivée. La première reprise est offerte : au début, rien ne dit ce qui servira. */
export const RESTORE = 1
export const LATER = 3
export const LEAD = 1

export interface Session {
  code: string
  /** La carte à trier est la première. */
  pile: string[]
  second: string[]
  board: string[]
  archive: string[]
  /** Combien de fois on peut encore remettre une carte sous la pile. */
  later: number
  /** Les paires déjà confrontées, justes ou fausses. */
  tried: string[]
  /** Les contradictions trouvées. */
  found: string[]
  credibility: number
  /** La reprise offerte est déjà utilisée. */
  restored?: true
  /** Les pistes suivies, si l'enquête en propose. */
  leads?: string[]
  /** Plus de crédibilité : il ne reste qu'à accuser. */
  over: boolean
}

export type Result = 'fait' | 'plein' | 'juste' | 'faux' | 'deja' | 'personne' | 'interdit' | 'presque'
export interface Outcome { state: Session; result: Result }

export const pairKey = (a: string, b: string): string => [a, b].sort().join('|')
export const contradictionOf = (c: Case, a: string, b: string): Contradiction | undefined =>
  c.contradictions.find(({ cards: [x, y] }) => pairKey(x, y) === pairKey(a, b))

const dealt = new WeakMap<Case, Map<string, Map<string, ShownCard>>>()

export function cardsOf(c: Case, s: Session): Map<string, ShownCard> {
  const known = dealt.get(c) ?? new Map<string, Map<string, ShownCard>>()
  dealt.set(c, known)
  let cards = known.get(s.code)
  if (!cards) {
    cards = new Map(deal(c, parseCode(c, s.code)!).map((card) => [card.id, card]))
    known.set(s.code, cards)
  }
  return cards
}

function shuffled(list: string[], rng: () => number): string[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Jamais plus de deux papiers ou objets de suite, tant qu'il reste quelqu'un à écouter. */
function varied(list: string[], spoken: (id: string) => boolean): string[] {
  const left = [...list], out: string[] = []
  while (left.length > 0) {
    const dry = out.length > 1 && out.slice(-2).every((id) => !spoken(id))
    const at = dry ? left.findIndex(spoken) : 0
    out.push(...left.splice(Math.max(at, 0), 1))
  }
  return out
}

export function start(c: Case, p: Party, rng: () => number): Session {
  const cards = deal(c, p)
  const isFirst = (id: string): boolean => c.cards.find((card) => card.id === id)!.first === true
  const spoken = (id: string): boolean => cards.find((card) => card.id === id)!.speaker !== undefined
  const pile = (n: 1 | 2): string[] => {
    const ids = cards.filter((card) => card.pile === n).map((card) => card.id)
    // Une mini-affaire se raconte dans l'ordre.
    return c.mini ? ids : varied(shuffled(ids, rng), spoken)
  }
  return {
    code: partyCode(c, p), pile: pile(1).sort((a, b) => Number(isFirst(b)) - Number(isFirst(a))), second: c.leads ? [] : pile(2),
    board: [], archive: [], later: LATER, tried: [], found: [], credibility: CREDIBILITY, over: false, ...(c.leads && { leads: [] }),
  }
}

const refuse = (state: Session, result: Result = 'interdit'): Outcome => ({ state, result })
const done = (state: Session): Outcome => ({ state, result: 'fait' })
const without = (list: string[], id: string): string[] => list.filter((x) => x !== id)

function pay(s: Session, cost: number): Session {
  const credibility = Math.max(0, s.credibility - cost)
  return { ...s, credibility, over: credibility === 0 }
}

/** Retire la carte du dessus. La seconde pile suit la première. */
function next(s: Session): Session {
  const pile = s.pile.slice(1)
  return pile.length > 0 ? { ...s, pile } : { ...s, pile: s.second, second: [] }
}

/** Pose une carte au tableau. `out` lui laisse sa place quand il est plein. */
function place(s: Session, card: string, out?: string): Session | Result {
  if (s.board.length < PLACES) return { ...s, board: [...s.board, card] }
  if (out === undefined) return 'plein'
  if (!s.board.includes(out)) return 'interdit'
  return { ...s, board: [...without(s.board, out), card], archive: [...s.archive, out] }
}

export function pin(s: Session, out?: string): Outcome {
  if (s.over || s.pile.length === 0) return refuse(s)
  const placed = place(s, s.pile[0], out)
  return typeof placed === 'string' ? refuse(s, placed) : done(next(placed))
}

export function archive(s: Session): Outcome {
  if (s.over || s.pile.length === 0) return refuse(s)
  return done(next({ ...s, archive: [...s.archive, s.pile[0]] }))
}

/** Envoie une carte épinglée aux archives, sans rien payer. */
export function unpin(s: Session, card: string): Outcome {
  if (s.over || !s.board.includes(card)) return refuse(s)
  return done({ ...s, board: without(s.board, card), archive: [...s.archive, card] })
}

/** Remet la carte tout au fond : elle revient après toutes les autres. */
export function later(s: Session): Outcome {
  if (s.over || s.later === 0 || s.pile.length + s.second.length < 2) return refuse(s)
  const rest = s.second.length > 0 ? { second: [...s.second, s.pile[0]] } : { pile: [...s.pile, s.pile[0]] }
  return done(next({ ...s, ...rest, later: s.later - 1 }))
}

export const restoreCost = (s: Session): number => s.restored ? RESTORE : 0

export function restore(s: Session, card: string, out?: string): Outcome {
  if (s.over || !s.archive.includes(card)) return refuse(s)
  const placed = place({ ...s, archive: without(s.archive, card) }, card, out)
  return typeof placed === 'string' ? refuse(s, placed) : done(pay({ ...placed, restored: true }, restoreCost(s)))
}

/** Une déclaration que son auteur a remplacée ou retirée. */
export function dropped(c: Case, s: Session, card: string): boolean {
  const cards = cardsOf(c, s)
  const { speaker, pile } = cards.get(card)!
  return speaker !== undefined && c.contradictions.some(({ cards: [a, b], opens, clears }) => s.found.includes(pairKey(a, b))
    && ((clears === speaker && pile === 'aveu')
      || ((a === card || b === card) && (clears ?? (opens && cards.get(opens)?.speaker)) === speaker)))
}

/** Cette carte n'a plus rien à dire : ses contradictions sont trouvées, ou visent une déclaration abandonnée. */
export function finished(c: Case, s: Session, card: string): boolean {
  const cards = cardsOf(c, s)
  const mine = c.contradictions.filter(({ cards: [a, b] }) =>
    (a === card || b === card) && cards.has(a) && cards.has(b) && clash(cards.get(a)!, cards.get(b)!) === 'oui')
  const used = mine.some(({ cards: [a, b] }) => s.found.includes(pairKey(a, b)))
  // Un alibi jamais confronté dit encore où était quelqu'un : il reste sous les yeux.
  if (!used && mine.some(({ clears }) => clears !== undefined)) return dropped(c, s, card)
  return dropped(c, s, card) || (mine.length > 0 && mine.every(({ cards: [a, b] }) =>
    s.found.includes(pairKey(a, b)) || dropped(c, s, a === card ? b : a)))
}

/** Les vers du poème, s'il y en a un. Ils ne quittent jamais la page. */
export const poem = (c: Case): string[] => c.cards.filter(({ pile }) => pile === 'poeme').map(({ id }) => id)
const inHand = (c: Case, s: Session, card: string): boolean => s.pile[0] === card || s.board.includes(card) || poem(c).includes(card)

/** Ranger les cartes et compter les preuves à la place du joueur : pas dans une affaire annoncée difficile. */
export const helped = (c: Case): boolean => c.mini?.level === undefined
export const replyTo = (c: Case, a: string, b: string) => c.replies?.find(({ cards }) => cards.includes(a) && cards.includes(b))

export function confront(c: Case, s: Session, a: string, b: string): Outcome {
  const allowed = a !== b && inHand(c, s, a) && inHand(c, s, b)
  if (s.over || !allowed) return refuse(s)
  const key = pairKey(a, b)
  if (s.tried.includes(key)) return refuse(s, 'deja')
  const cards = cardsOf(c, s)
  // Déclaration contre aveu : elles se contredisent, mais le jeu l'a déjà dit en ouvrant l'aveu.
  const { speaker } = cards.get(a)!
  if (speaker !== undefined && speaker === cards.get(b)!.speaker) return refuse(s, 'personne')
  const answer = clash(cards.get(a)!, cards.get(b)!)
  const tried = [...s.tried, key]
  if (answer === 'non' && replyTo(c, a, b)?.free) return refuse(s, 'presque')
  if (answer === 'non') return { state: pay({ ...s, tried }, WRONG), result: 'faux' }
  const opens = contradictionOf(c, a, b)?.opens
  let state: Session = { ...s, tried, found: [...s.found, key] }
  // Une carte qui a tout dit se range seule, sans rien coûter. Dans une affaire difficile, ce serait un indice : seule part une déclaration abandonnée.
  const over = helped(c) ? finished : dropped
  for (const card of new Set([a, b, ...s.board].filter((x) => !poem(c).includes(x) && over(c, state, x)))) {
    state = { ...state, board: without(state.board, card), archive: [...state.archive, card] }
    if (state.pile[0] === card) state = next(state)
  }
  return { state: opens ? { ...state, pile: [opens, ...state.pile] } : state, result: 'juste' }
}

export const canAccuse = (s: Session): boolean => s.over || (s.leads ? s.leads.length > 0 || s.pile.length === 0 : s.second.length === 0)

/** Les pistes qu'on peut encore suivre. */
export const leadsLeft = (c: Case, s: Session): Lead[] => c.leads?.list.filter(({ id }) => !s.leads?.includes(id)) ?? []
/** Combien de pistes gratuites il reste. */
export const freeLeads = (c: Case, s: Session): number => Math.max(0, (c.leads?.free ?? 0) - (s.leads?.length ?? 0))

/** Suit une piste une fois la pile triée. Une piste ne peut pas prendre le dernier point. */
export function follow(c: Case, s: Session, id: string): Outcome {
  const lead = leadsLeft(c, s).find((x) => x.id === id)
  const cost = freeLeads(c, s) > 0 ? 0 : LEAD
  if (s.over || !lead || s.pile.length > 0 || s.credibility <= cost) return refuse(s)
  const cards = cardsOf(c, s)
  return done(pay({ ...s, leads: [...s.leads!, id], pile: lead.cards.filter((x) => cards.has(x)) }, cost))
}
