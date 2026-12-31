// SPDX-License-Identifier: GPL-3.0-or-later
import { clash } from '../engine/rules/clash'
import { archive, cardsOf, confront, contradictionOf, finished, follow, freeLeads, later, leadsLeft, pairKey, pin, PLACES, restore, start, type Outcome, type Session } from '../engine/rules/session'
import type { Case, Party, ShownCard } from '../engine/rules/types'
import { AXES, judge, type Answer, type Verdict } from '../engine/rules/verdict'

export interface Skill {
  /** Part des vraies contradictions qu'il voit. */
  sees: number
  /** Part des autres paires où il croit en voir une. */
  imagines: number
  /** Part des paires sans aucun rapport qu'il croit pourtant contradictoires. */
  strays: number
  /** Une fois tout trié, il essaie les paires qu'il n'a pas osé confronter. */
  tries: boolean
  /** Part des cartes archivées dont il se souvient encore. Sans valeur : toutes. */
  recalls?: number
}

export interface Played { verdict: Verdict; session: Session; proven: number; moves: number }

/** Joue une partie. Il oppose surtout des cartes qui parlent du même sujet, et relit ses archives sans payer. */
export const play = (c: Case, p: Party, skill: Skill, rng: () => number): Verdict => playFully(c, p, skill, rng).verdict

export function playFully(c: Case, p: Party, skill: Skill, rng: () => number): Played {
  let moves = 0
  let s: Session = start(c, p, rng)
  const cards = cardsOf(c, s)
  const beliefs = new Map<string, boolean>()
  const step = (o: Outcome): boolean => { s = o.state; moves++; return o.result !== 'interdit' && o.result !== 'plein' }
  const related = (a: ShownCard, b: ShownCard) => (a.kind !== b.kind || a.speaker !== b.speaker) && a.facts.some((x) => b.facts.some((y) => x.key === y.key))
  const memory = new Map<string, boolean>()
  const recalled = (): string[] => skill.recalls === undefined ? s.archive : s.archive.filter((id) => {
    if (!memory.has(id)) memory.set(id, rng() < skill.recalls!)
    return memory.get(id)!
  })
  const partners = (id: string) => [...s.board, ...recalled()].filter((x) => !finished(c, s, x) && related(cards.get(id)!, cards.get(x)!))
  /** Le jeu refuse cette paire sans rien coûter. */
  const samePerson = (a: string, b: string) => cards.get(a)!.speaker !== undefined && cards.get(a)!.speaker === cards.get(b)!.speaker
  const believes = (a: string, b: string): boolean => {
    const key = pairKey(a, b)
    if (!beliefs.has(key)) beliefs.set(key, rng() < (clash(cards.get(a)!, cards.get(b)!) === 'oui' ? skill.sees : related(cards.get(a)!, cards.get(b)!) ? skill.imagines : skill.strays))
    return beliefs.get(key)!
  }
  const settled = (id: string) => s.tried.some((key) => key.split('|').includes(id))
  /** La place la moins utile : une carte déjà confrontée, sinon la plus ancienne. */
  const spare = (keep: string[]) => {
    const free = s.board.filter((x) => !keep.includes(x))
    return s.board.length < PLACES ? undefined : free.find(settled) ?? free[0]
  }
  const oppose = (a: string, b: string): void => {
    for (const id of [a, b]) {
      if (s.pile[0] !== id && !s.board.includes(id)) step(restore(s, id, spare([a, b])))
    }
    // Une des deux au moins doit être au tableau : ici, l'autre peut être en main.
    const o = confront(c, s, a, b)
    // Bastiac a répondu sans rien faire payer : il n'y revient pas.
    if (o.result === 'presque') beliefs.set(pairKey(a, b), false)
    step(o)
  }
  const proven = (axis: string) => s.found.some((key) => contradictionOf(c, ...key.split('|') as [string, string])?.proves === axis)

  const sort = (): void => {
    while (!s.over && s.pile.length > 0) {
      const top = s.pile[0]
      const target = [...partners(top), ...[...s.board, ...recalled()].filter((x) => !finished(c, s, x) && !related(cards.get(top)!, cards.get(x)!) && !samePerson(top, x))].find((x) => !s.tried.includes(pairKey(top, x)) && believes(top, x))
      if (target) {
        oppose(top, target)
        // Un aveu peut être arrivé dessus : la boucle le prend d'abord.
        continue
      }
      // Rien à lui opposer encore : au tableau s'il reste une place, sinon aux archives.
      const alone = partners(top).length === 0
      if (alone && s.board.length === PLACES && later(s).result === 'fait') step(later(s))
      else step(alone && s.board.length < PLACES ? pin(s) : archive(s))
    }
  }
  sort()

  /** Ce que promet une piste, d'après ce qu'il a vu : la preuve qu'il attend, un témoin de plus, ou rien. */
  const promise = (ids: string[]): number => {
    const seen = new Set([...s.board, ...s.archive])
    const worth = c.contradictions.map(({ cards: [a, b], proves, opens }) => {
      const other = ids.includes(a) ? b : ids.includes(b) ? a : undefined
      if (other === undefined) return 0
      if (proves && !proven(proves) && seen.has(other)) return 2
      return opens && !proven('qui') && seen.has(other) ? 1 : 0
    })
    return Math.max(...worth)
  }
  while (!s.over && AXES.some((axis) => !proven(axis))) {
    const open = leadsLeft(c, s).map((x) => ({ x, worth: promise(x.cards) }))
    const top = Math.max(0, ...open.map(({ worth }) => worth))
    const best = open.filter(({ worth }) => worth === top)
    if (best.length === 0 || (freeLeads(c, s) === 0 && (top === 0 || s.credibility <= 3))) break
    if (!step(follow(c, s, best[Math.floor(rng() * best.length)].x.id))) break
    sort()
  }

  if (skill.tries) {
    for (;;) {
      const missing = AXES.filter((axis) => !proven(axis))
      if (s.over || missing.length === 0) break
      const held = [...s.board, ...recalled()].filter((x) => !finished(c, s, x))
      const left = held.flatMap((a, i) => held.slice(i + 1).map((b) => [a, b] as const))
        .filter(([a, b]) => related(cards.get(a)!, cards.get(b)!) && !s.tried.includes(pairKey(a, b)))
        .filter(([a, b]) => {
          const known = contradictionOf(c, a, b)
          return known && (known.proves ? missing.includes(known.proves) : missing.includes('qui'))
        })
      if (left.length === 0) break
      oppose(...left[Math.floor(rng() * left.length)])
      sort()
    }
  }

  // Il donne ce qu'il a prouvé, et devine le reste.
  const answer = Object.fromEntries(AXES.map((axis) => [axis, guess(c, p, axis, proven(axis), rng)])) as unknown as Answer
  return { verdict: judge(c, s, answer).verdict, session: s, proven: AXES.filter(proven).length, moves }
}

function guess(c: Case, p: Party, axis: (typeof AXES)[number], proven: boolean, rng: () => number): string {
  const { culprit, method, motive } = c.intrigues.find((i) => i.id === p.intrigue)!
  if (proven) return { qui: culprit, comment: method, pourquoi: motive }[axis]
  const list = { qui: c.suspects, comment: c.methods, pourquoi: c.motives }[axis]
  return list[Math.floor(rng() * list.length)].id
}

export const PLAYERS: Record<string, Skill> = {
  'sans juger': { sees: 0, imagines: 0, strays: 0, tries: true },
  'moyen': { sees: 0.6, imagines: 0.2, strays: 0.003, tries: true },
  'attentif': { sees: 0.85, imagines: 0.08, strays: 0.001, tries: true },
  'très attentif': { sees: 0.95, imagines: 0.03, strays: 0.0003, tries: true },
}
