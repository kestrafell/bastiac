// SPDX-License-Identifier: GPL-3.0-or-later
import { clash, minutes } from '../../engine/rules/clash'
import { allParties, deal, intrigueOf, versionsIn } from '../../engine/rules/party'
import { contradictionOf, CREDIBILITY, LEAD, pairKey } from '../../engine/rules/session'
import type { Case, Contradiction } from '../../engine/rules/types'
import { axesOf, truthOf } from '../../engine/rules/verdict'

/** `rule` suit la numérotation de la conception, section 5. */
export interface Problem { rule: number; party?: string; card?: string; message: string }

export const MAX_TEXT = 200

/** Vérifie une enquête sur toutes ses parties. Une liste vide veut dire que la logique tient. */
export function checkCase(c: Case): Problem[] {
  const written = checkWriting(c)
  // Sans identifiants sûrs, le reste n'aurait pas de sens.
  if (written.length > 0) return written

  const problems: Problem[] = []
  const once = new Set<string>()
  const add = (rule: number, message: string, card?: string, party?: string): void => {
    if (once.has(`${rule}${message}`)) return
    once.add(`${rule}${message}`)
    problems.push({ rule, party, card, message })
  }
  const nameOf = (id: string): string => c.suspects.find((s) => s.id === id)!.name
  /** Ce que le joueur lit sur une carte, et les coupables possibles à ce moment-là. */
  const culpritsOfText = new Map<string, { version: string; culprits: Set<string> }>()
  const seenPairs = new Set<string>()
  const answers = new Map<Contradiction, { values: Set<string>; culprits: Set<string> }>()

  for (const p of allParties(c)) {
    const { culprit } = intrigueOf(c, p)
    const where = `${p.intrigue}, mensonges de ${p.liars.join(' et ')}${p.draw === undefined ? '' : `, tirage ${p.draw}`}`
    for (const card of c.cards) {
      if (versionsIn(c, p, card).length > 1) add(3, `La carte ${card.id} a plusieurs versions valables dans la même partie. Leurs conditions « when » doivent s'exclure.`, card.id, where)
    }
    const cards = deal(c, p)
    for (const lead of c.leads?.list ?? []) {
      if (!lead.cards.some((id) => cards.some((x) => x.id === id))) add(11, `La piste ${lead.id} ne donne aucune carte dans une des parties. Une piste mène toujours quelque part.`, undefined, where)
    }
    for (const card of cards) {
      const key = [card.id, card.text, card.detail].join('\n')
      const known = culpritsOfText.get(key) ?? { version: `${card.id}/${card.version}`, culprits: new Set() }
      known.culprits.add(culprit)
      culpritsOfText.set(key, known)
    }

    const present: Contradiction[] = []
    cards.forEach((a, i) => cards.slice(i + 1).forEach((b) => {
      if (clash(a, b) !== 'oui') return
      if ([a, b].every((x) => x.kind === 'constat' || x.sure)) add(2, `Deux constats se contredisent : ${a.id} et ${b.id}. Un constat ou un témoignage est toujours vrai, change un des deux faits.`, a.id, where)
      const known = contradictionOf(c, a.id, b.id)
      if (!known) add(1, `Les cartes ${a.id} et ${b.id} se contredisent, mais rien ne le déclare. Ajoute la contradiction, ou change un des faits.`, a.id, where)
      else present.push(known)
      seenPairs.add(pairKey(a.id, b.id))
    }))

    const reached = new Set(cards.filter((card) => card.pile !== 'aveu').map((card) => card.id))
    for (let size = -1; size !== reached.size;) {
      size = reached.size
      for (const { cards: [a, b], opens } of present) if (opens && reached.has(a) && reached.has(b)) reached.add(opens)
    }
    for (const card of cards) if (!reached.has(card.id)) add(4, `La carte ${card.id} n'arrive jamais : aucune confrontation possible ne l'ouvre.`, card.id, where)

    const truth = truthOf(c, p)
    for (const axis of axesOf(c)) {
      const proofs = present.filter((x) => x.proves === axis)
      if (proofs.length !== 1) add(5, `Il faut une seule preuve pour « ${axis} » dans chaque partie. Il y en a ${proofs.length}.`, undefined, where)
    }
    for (const x of present) {
      if (!x.proves) continue
      const known = answers.get(x) ?? { values: new Set(), culprits: new Set() }
      known.values.add(truth[x.proves])
      known.culprits.add(culprit)
      answers.set(x, known)
    }
  }

  for (const { cards: [a, b] } of c.contradictions) {
    if (!seenPairs.has(pairKey(a, b))) add(1, `La contradiction entre ${a} et ${b} est déclarée, mais leurs faits ne se contredisent dans aucune partie.`, a)
  }
  for (const { id, name } of c.suspects) {
    if (!c.intrigues.some((i) => i.culprit === id)) add(6, `${name} n'est jamais coupable. Un habitué le saurait : écris une intrigue où c'est le cas.`)
  }
  for (const { version, culprits } of culpritsOfText.values()) {
    if (culprits.size < 2) add(7, `La carte ${version} trahit le coupable à elle seule : on ne la voit que quand c'est ${nameOf([...culprits][0])}.`, version.split('/')[0])
  }
  for (const [list, field] of [[c.methods, 'method'], [c.motives, 'motive']] as const) {
    for (const { id, name } of list) {
      const culprits = new Set(c.intrigues.filter((i) => i[field] === id).map((i) => i.culprit))
      if (culprits.size < 2) add(8, `« ${name} » doit valoir pour au moins deux coupables différents. Il y en a ${culprits.size}.`)
    }
  }
  for (const [{ cards: [a, b], proves }, { values, culprits }] of answers) {
    if (values.size > 1) add(9, `La contradiction entre ${a} et ${b} prouve « ${proves} », mais elle apparaît avec plusieurs réponses : ${[...values].join(', ')}.`, a)
    if (proves !== 'qui' && culprits.size < 2) add(9, `La contradiction entre ${a} et ${b} ne devait prouver que « ${proves} », mais elle désigne aussi le coupable.`, a)
  }
  return problems
}

/** Règle 10 : ce qui se vérifie sans jouer. */
function checkWriting(c: Case): Problem[] {
  const problems: Problem[] = []
  const add = (message: string, card?: string): void => { problems.push({ rule: 10, card, message }) }
  const text = (value: string, what: string, card?: string, max = Infinity): void => {
    if (!value.trim()) add(`Il manque un texte : ${what}.`, card)
    if ([...value].length > max) add(`Texte trop long pour ${what} : ${[...value].length} signes, ${max} au plus.`, card)
  }
  const unique = (ids: string[], what: string): void => {
    for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) add(`L'identifiant ${id} sert deux fois parmi les ${what}.`)
    // « | », « . » et « / » séparent les codes et les clés.
    for (const id of ids) if (!/^[a-z0-9-]+$/.test(id)) add(`L'identifiant « ${id} » (${what}) ne doit contenir que des minuscules, des chiffres et des tirets.`)
  }
  const known = (list: { id: string }[], id: string, what: string, card?: string): void => {
    if (!list.some((x) => x.id === id)) add(`${what} inconnu dans l'enquête : « ${id} ».`, card)
  }

  unique([c.id], 'enquêtes')
  unique(c.cards.map((x) => x.id), 'cartes')
  unique(c.suspects.map((x) => x.id), 'suspects')
  unique(c.methods.map((x) => x.id), 'méthodes')
  unique(c.motives.map((x) => x.id), 'mobiles')
  unique(c.intrigues.map((x) => x.id), 'intrigues')
  text(c.title, 'le titre')
  text(c.summary, 'le résumé du catalogue', undefined, 80)
  if (c.version > 1) text(c.news ?? '', 'ce que change cette édition (news)', undefined, 90)
  text(c.colophon.making, 'la fabrication, dans le colophon', undefined, 300)
  text(c.colophon.date, 'la date, dans le colophon', undefined, 40)
  if (c.colophon.credits.length === 0) add('Le colophon ne cite personne. Ajoute au moins un rôle et un nom.')
  for (const { role, names } of c.colophon.credits) {
    text(role, 'un rôle, dans le colophon', undefined, 40)
    if (names.length === 0) add(`Le colophon ne dit pas qui a fait : ${role}.`)
    for (const { name, link } of names) {
      text(name, `un nom pour « ${role} », dans le colophon`, undefined, 60)
      if (link !== undefined && !/^https:\/\/[^\s]+$/.test(link)) add(`Le lien de ${name}, dans le colophon, doit commencer par https://.`)
    }
  }
  text(c.intro, 'l\'introduction')
  if (c.words) {
    const { hello, rule, ending } = c.words
    text(hello, 'la première phrase de Bastiac (words.hello)', undefined, MAX_TEXT)
    text(rule, 'la règle de cette enquête (words.rule)', undefined, 400)
    for (const [id, line] of Object.entries(ending)) text(line, `la phrase de fin « ${id} » (words.ending)`, undefined, MAX_TEXT)
  } else if (c.liars === 0 && !c.mini) add('Aucun innocent ne ment : écris les mots de cette enquête (words), sinon le jeu annonce des menteurs.')
  for (const { id, who, mark } of c.suspects) {
    text(who, `qui est ${id}`, undefined, 40)
    if (mark !== undefined) {
      text(mark.text, `le rappel à côté du nom de ${id}`, undefined, 20)
      text(mark.short, `le rappel de ${id} sur le tableau`, undefined, 6)
    }
  }
  for (const { id, name } of [...c.suspects, ...c.methods, ...c.motives]) text(name, `le nom de ${id}`)

  for (const card of c.cards) {
    text(card.title, `le titre de la carte ${card.id}`, card.id)
    if (card.speaker !== undefined) known(c.suspects, card.speaker, 'Suspect', card.id)
    unique(card.versions.map((v) => v.id), `versions de ${card.id}`)
    for (const v of card.versions) {
      text(v.text, `la carte ${card.id}/${v.id}`, card.id, MAX_TEXT)
      if (v.detail !== undefined) text(v.detail, `le détail de ${card.id}/${v.id}`, card.id, MAX_TEXT)
      for (const suspect of Object.keys(v.when?.roles ?? {})) known(c.suspects, suspect, 'Suspect', card.id)
      for (const id of v.when?.methode ?? []) known(c.methods, id, 'Méthode', card.id)
      for (const id of v.when?.mobile ?? []) known(c.motives, id, 'Mobile', card.id)
      for (const n of v.when?.tirage ?? []) if (!Number.isInteger(n) || n < 0 || n >= (c.draws ?? 1)) add(`Le tirage ${n} n'existe pas dans cette enquête.`, card.id)
      for (const f of v.facts) {
        for (const time of [f.from, f.to]) if (time !== undefined && !/^\d\d:[0-5]\d$/.test(time)) add(`Heure illisible dans ${card.id}/${v.id} : « ${time} ». Écris 22:40.`, card.id)
        if (f.from !== undefined && f.to !== undefined && minutes(f.from) >= minutes(f.to)) add(`Dans ${card.id}/${v.id}, le fait ${f.key} finit avant de commencer. Après minuit, on compte 24:30.`, card.id)
      }
    }
  }
  const pairs = c.contradictions.map(({ cards: [a, b] }) => pairKey(a, b))
  for (const pair of new Set(pairs.filter((x, i) => pairs.indexOf(x) !== i))) add(`La contradiction ${pair} est déclarée deux fois.`)
  for (const x of c.contradictions) {
    for (const id of x.cards) known(c.cards, id, 'Carte')
    text(x.explain, `l'explication de ${x.cards.join(' et ')}`)
    if (x.clears !== undefined) known(c.suspects, x.clears, 'Suspect')
    if (x.opens === undefined) continue
    known(c.cards, x.opens, 'Carte')
    if (c.cards.some((card) => card.id === x.opens && card.pile !== 'aveu')) add(`La carte ${x.opens} est ouverte par une confrontation : sa pile doit être « aveu ».`, x.opens)
  }
  if (c.leads) {
    const { free, list } = c.leads
    unique(list.map((x) => x.id), 'pistes')
    for (const x of list) {
      text(x.title, `la piste ${x.id}`, undefined, 30)
      if (x.text !== undefined) text(x.text, `ce que promet la piste ${x.id}`, undefined, 60)
      if (x.suspect !== undefined) known(c.suspects, x.suspect, 'Suspect')
      for (const id of x.cards) known(c.cards, id, 'Carte')
    }
    for (const card of c.cards.filter((x) => x.pile === 2)) {
      const count = list.filter((x) => x.cards.includes(card.id)).length
      if (count !== 1) add(`La carte ${card.id} est dans la pile 2 : elle doit appartenir à une piste et une seule. Elle en a ${count}.`, card.id)
    }
    for (const id of list.flatMap((x) => x.cards)) if (c.cards.some((card) => card.id === id && card.pile !== 2)) add(`La carte ${id} vient d'une piste : sa pile doit être 2.`, id)
    if (free < 1 || free >= list.length) add('Le nombre de pistes gratuites doit laisser un choix : au moins une, et moins que toutes.')
    if ((list.length - free) * LEAD >= CREDIBILITY) add('Suivre toutes les pistes viderait la crédibilité. Une partie sans erreur doit toujours pouvoir aboutir.')
    text(c.twist?.title ?? '', 'le titre de la règle propre à cette enquête (twist)', undefined, 30)
    text(c.twist?.text ?? '', 'la règle propre à cette enquête (twist)', undefined, 400)
  }
  for (const i of c.intrigues) {
    known(c.suspects, i.culprit, 'Suspect')
    if (c.methods.length > 0) known(c.methods, i.method, 'Méthode')
    if (c.motives.length > 0) known(c.motives, i.motive, 'Mobile')
    text(i.story, `le récit de ${i.id}`)
  }
  return problems
}

