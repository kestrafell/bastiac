// SPDX-License-Identifier: GPL-3.0-or-later
import { emptyIdea, FIELDS, ideaToText, longest, NAMES, notReady, textToIdea, type Idea } from '../rules/ideas'
import { searchCases } from '../rules/search'
import type { Listed } from 'virtual:catalogue'
import { byScore, MOST_REASONS, reasonsFor, scoreOf, scoreText } from '../rules/votes'
import { newToken, onlineIdeas, opinion, propose, send, sentNote, sentWhy, SERVICE, sync, votes, type Shared } from './ballot'
import { h } from './dom'
import type { Share } from './share'
import { edited, started, markSeen, unread, onShelf, putOnShelf, readIdeas, readStars, readWhy, writeIdeas, writeStars, writeWhy, type MyIdea } from './save'

/** Ce que l'écran principal prête au catalogue. */
export interface Tools {
  cases: Listed[]
  /** Les petites affaires, et le bouton qui en ouvre une. */
  minis: Listed[]
  miniButton: (c: Listed, listed: true) => HTMLElement
  show: (...children: Node[]) => void
  enter: () => void
  toShelf: () => void
  openCase: (c: Listed) => void
  /** Garde l'étagère hors ligne. Faux si une enquête n'a pas pu être téléchargée. */
  keepShelf: () => Promise<boolean>
  /** Le jeu est sur le site : les enquêtes de l'étagère se téléchargent. */
  online: boolean
  button: (text: string, act: () => void, props?: Record<string, string>) => HTMLButtonElement
  heading: (tag: 'h1' | 'h2', text: string) => HTMLElement
  dialog: (title: string, body: Node[], ...buttons: HTMLButtonElement[]) => HTMLElement
  close: () => void
  copyButton: (text: string, content: () => string) => HTMLElement
  say: (text: string) => void
  offer: (what: Share) => void
}

/** Les idées du dépôt : un fichier texte chacune, au format de `ideaToText`. */
const FILES = import.meta.glob<string>('../../ideas/*.txt', { eager: true, import: 'default', query: '?raw' })
const BUNDLED = Object.entries(FILES).flatMap(([path, text]): Shared[] => {
  const idea = textToIdea(text)
  return idea ? [{ id: path.split('/').pop()!.replace('.txt', ''), ...idea, author: /^Proposée par : (.+)$/m.exec(text)?.[1] }] : []
})
/** Les idées ouvertes au vote. Une idée relue en ligne remplace celle livrée sous le même nom. */
const shared = (): Shared[] => {
  const online = SERVICE === '' ? [] : onlineIdeas()
  return [...BUNDLED.filter((x) => !online.some((y) => y.id === x.id)), ...online]
}

const plural = (n: number, one: string, many: string): string => `${n} ${n > 1 ? many : one}`

/** Les étoiles reçues de tous, puis la sienne. */
function score(key: string): HTMLElement {
  const all = scoreOf(votes(), key)
  const mine = readStars(key)
  // Une invitation, sauf pour qui a déjà noté.
  const none = SERVICE === '' ? (mine > 0 ? '' : key.startsWith('idee:') ? 'Elle te plaît ? Note-la !' : 'Essaie cette enquête et note-la !')
    : mine > 0 ? 'Pas encore de vote reçu'
    : key.startsWith('idee:') ? 'Pas encore de vote. Elle te plaît ? Note-la !' : 'Pas encore de vote. Essaie cette enquête et note-la !'
  const why = all && opinion(key)
  return h('span', { class: 'score', 'data-score': key }, h('span', { class: all ? 'got' : 'small' }, all ? scoreText(all) : none),
    why && h('span', { class: 'small' }, why),
    mine > 0 && h('span', { class: 'small' }, `Ta note : ${plural(mine, 'étoile', 'étoiles')}`))
}

/** Pourquoi cette note. Rien à écrire, et rien d'obligatoire. */
function whyRow(key: string, get: () => string[], set: (why: string[]) => void): HTMLElement {
  const box = h('div', { class: 'why', role: 'group', 'aria-label': 'Pourquoi cette note' })
  const draw = (focus?: string): void => {
    const mine = get()
    box.replaceChildren(h('p', { class: 'small' }, `Pourquoi ? ${MOST_REASONS} raisons au plus, si tu veux.`), ...Object.entries(reasonsFor(key)).map(([id, text]) => {
      const on = mine.includes(id)
      return h('button', { type: 'button', 'data-why': id, 'aria-pressed': String(on), disabled: !on && mine.length >= MOST_REASONS,
        click: () => { set(on ? mine.filter((x) => x !== id) : [...mine, id]); draw(id) } }, text)
    }))
    if (focus) box.querySelector<HTMLElement>(`[data-why="${focus}"]`)!.focus()
  }
  draw()
  return box
}

function starRow(title: string, get: () => number, set: (n: number) => void): HTMLElement {
  const row = h('div', { class: 'stars', role: 'group', 'aria-label': `Ta note pour ${title}` })
  const draw = (focus?: number): void => {
    const mine = get()
    row.replaceChildren(...[1, 2, 3, 4, 5].map((n) => h('button', {
      type: 'button', 'aria-label': plural(n, 'étoile sur 5', 'étoiles sur 5'), 'aria-pressed': String(n === mine),
      click: () => { set(n === mine ? 0 : n); draw(n) },
    }, n <= mine ? '★' : '☆')))
    if (focus) (row.children[focus - 1] as HTMLElement).focus()
  }
  draw()
  return row
}

/** Les étoiles, et de quoi les envoyer. Rien ne part sans ce bouton. */
export function vote(key: string, title: string, received: () => void = () => {}): HTMLElement {
  const said = h('p', { class: 'small', role: 'status' })
  const button = h('button', { type: 'button', click: async () => {
    if (button.getAttribute('aria-disabled')) return
    const note = readStars(key)
    button.setAttribute('aria-disabled', 'true')
    said.textContent = 'Envoi…'
    const ok = await send(key, note, readWhy(key))
    button.removeAttribute('aria-disabled')
    said.textContent = !ok ? 'La note n\'est pas partie. Vérifie ta connexion, puis réessaie.' : note === 0 ? 'Ta note est retirée.' : 'Note envoyée. Merci !'
    draw()
    if (ok) received()
  } })
  const draw = (): void => {
    const mine = readStars(key)
    const sent = sentNote(key)
    button.hidden = mine === sent && (mine === 0 || [...readWhy(key)].sort().join() === sentWhy(key))
    // On ne demande pourquoi qu'une fois la note donnée.
    const asked = why.childElementCount > 0
    if (mine > 0 && !asked) why.replaceChildren(whyRow(key, () => readWhy(key), (x) => { writeWhy(key, x); said.textContent = ''; draw() }))
    else if (mine === 0) why.replaceChildren()
    button.textContent = mine === 0 ? 'Retirer ma note envoyée' : sent === 0 ? 'Envoyer ma note' : 'Envoyer ma nouvelle note'
  }
  const why = h('div', {})
  const row = starRow(title, () => readStars(key), (n) => { writeStars(key, n); if (n === 0) writeWhy(key, []); said.textContent = ''; draw() })
  draw()
  return h('div', { class: 'vote' }, row, why, ...(SERVICE === '' ? [] : [button, said]))
}

/** Le nombre d'idées ouvertes au vote. */
export const ideaCount = (): number => shared().length

export function library(t: Tools): { catalogue: () => void; ideas: () => void } {
  /** Les deux moitiés du catalogue. */
  const tabs = (here: 'enquetes' | 'idees'): HTMLElement => h('nav', { class: 'tabs', 'aria-label': 'Catalogue' },
    ...([['enquetes', `Affaires (${t.cases.length + t.minis.length})`, catalogue], ['idees', `Idées (${ideaCount()})`, ideas]] as const).map(([id, text, open]) =>
      t.button(text, () => { open(); t.enter() }, { 'data-key': `onglet-${id}`, ...(id === here && { 'aria-current': 'page' }) })))

  const back = (text: string, act: () => void): HTMLElement => h('div', { class: 'top' }, t.button(text, act, { class: 'plain' }))
  let query = ''
  let best = false

  /** Les étoiles et les idées arrivent après l'ouverture. Si on a déjà touché l'écran, on ne déplace rien : seules les moyennes changent. */
  async function arrive(said: HTMLElement, list: HTMLElement, add: () => void, redraw: () => void): Promise<void> {
    const page = said.closest('main')!
    let touched = false
    const touch = (): void => { touched = true }
    page.addEventListener('pointerdown', touch)
    page.addEventListener('keydown', touch)
    const ok = await sync()
    if (ok === undefined || !page.isConnected) return
    if (!ok) said.textContent = 'Le site ne répond pas : voici les dernières étoiles connues.'
    if (touched) {
      for (const x of list.querySelectorAll<HTMLElement>('[data-score]')) x.replaceWith(score(x.dataset.score!))
      add()
    } else redraw()
    const ideasTab = page.querySelector('[data-key="onglet-idees"]')
    if (ideasTab) ideasTab.textContent = `Idées (${ideaCount()})`
  }

  function catalogue(): void {
    // Les nouvelles viennent en tête, pour cette visite seulement.
    const fresh = unread([...t.cases, ...t.minis])
    markSeen([...t.cases, ...t.minis])
    const count = h('p', { class: 'small', role: 'status' })
    const said = h('p', { class: 'small', role: 'status' })
    const list = h('div', { class: 'books' })
    const small = h('section', { class: 'books' })
    const field = h('input', { type: 'search', 'data-key': 'recherche', autocomplete: 'off', input: () => { query = field.value; draw() } })
    field.value = query
    const order = h('input', { type: 'checkbox', change: () => { best = order.checked; draw() } })
    order.checked = best

    function draw(): void {
      const some = searchCases(t.cases, query)
      const found = best ? byScore(some, votes(), (c) => `enquete:${c.id}`) : [...some].sort((a, b) => Number(fresh.includes(b)) - Number(fresh.includes(a)))
      count.textContent = found.length === 0 ? 'Aucune grande enquête ne correspond. Essaie un lieu, une année ou un métier.' : plural(found.length, 'enquête', 'enquêtes')
      list.replaceChildren(...found.map(row))
      const minis = searchCases(t.minis, query)
      small.replaceChildren(...minis.length === 0 ? [] : [t.heading('h2', 'Petites affaires'), h('p', { class: 'small' }, 'Quelques minutes, une seule solution.'),
        ...minis.map((c) => { const x = t.miniButton(c, true); if (fresh.includes(c)) x.lastElementChild!.prepend(h('span', { class: 'tag new' }, 'Nouveau')); else if (edited(c)) x.lastElementChild!.prepend(h('span', { class: 'tag new' }, 'Nouvelle édition')); return x })])
    }
    function row(c: Listed): HTMLElement {
      const here = onShelf(t.cases).includes(c)
      const toggle = t.button(here ? 'Retirer de l\'étagère' : 'Ajouter à l\'étagère', () => {
        const move = (): void => {
          putOnShelf(t.cases, c, !here)
          draw()
          t.say(here ? `${c.title} n'est plus sur ton étagère. Tes parties et tes solutions sont gardées.` : `${c.title} est sur ton étagère.`)
          const kept = t.keepShelf()
          if (!here && t.online) kept.then((ok) => { said.textContent = ok ? `${c.title} se joue maintenant sans connexion.` : `${c.title} n'est pas encore téléchargée : elle le sera à ta prochaine connexion.` })
          list.querySelector<HTMLElement>(`[data-key="ranger-${c.id}"]`)?.focus()
        }
        if (here) farewell(c, move)
        else move()
      }, { 'data-key': `ranger-${c.id}`, 'aria-label': `${here ? 'Retirer' : 'Ajouter'} : ${c.title}` })
      return h('div', { class: 'book' },
        h('button', { type: 'button', class: 'open', 'data-key': `catalogue-${c.id}`, click: () => t.openCase(c) },
          h('img', { src: c.cover, alt: '', width: '900', height: '1200' }),
          h('span', {}, fresh.includes(c) && h('span', { class: 'tag new' }, 'Nouveau'), edited(c) && h('span', { class: 'tag new' }, 'Nouvelle édition'), h('b', {}, c.title), h('span', {}, c.summary), edited(c) && h('span', { class: 'small' }, `Ce qui change : ${c.news}`),
            score(`enquete:${c.id}`),
            started(c) && h('span', { class: 'tag' }, 'Partie en cours'))),
        toggle)
    }

    /** Avant de quitter l'étagère, on demande une note, ou on montre celle déjà donnée. On peut toujours refuser. */
    function farewell(c: Listed, move: () => void): void {
      const key = `enquete:${c.id}`
      const before = readStars(key)
      let note = before
      let why = readWhy(key)
      const reasons = h('div', {})
      const leave = (): void => { t.close(); move() }
      /** La note que les autres voient est déjà celle-ci. */
      const same = (): boolean => SERVICE === '' || (note === sentNote(key) && [...why].sort().join() === sentWhy(key))
      const valid = t.button('', async () => {
        const quiet = same()
        writeStars(key, note)
        writeWhy(key, why)
        leave()
        if (quiet) return
        const ok = await send(key, note, why)
        draw()
        t.say(ok ? 'Note envoyée. Merci !' : 'La note n\'est pas partie. Tu pourras la renvoyer depuis la page de l\'enquête.')
      }, { class: 'main' })
      const update = (): void => {
        valid.disabled = note === 0
        valid.textContent = before > 0 && same() && note === before ? 'Garder ma note et retirer' : SERVICE === '' ? 'Valider ma note et retirer' : 'Envoyer ma note et retirer'
        if (note === 0) { why = []; reasons.replaceChildren() } else if (reasons.childElementCount === 0) reasons.append(whyRow(key, () => why, (x) => { why = x; update() }))
      }
      const without = before === 0 ? 'Retirer sans noter' : same() ? undefined : 'Retirer sans envoyer'
      update()
      t.dialog(`Retirer « ${c.title} » ?`, [
        h('p', {}, before === 0 ? 'Avant de la ranger, combien d\'étoiles lui donnes-tu ?' : 'Voici ta note. Tu peux encore la changer.'),
        starRow(c.title, () => note, (n) => { note = n; update() }),
        reasons,
      ], valid, ...(without ? [t.button(without, leave)] : []), t.button('Garder sur l\'étagère', t.close))
    }

    draw()
    t.show(h('main', { class: 'page' }, ...[
      back('← Étagère', t.toShelf),
      t.heading('h1', 'Catalogue'),
      tabs('enquetes'),
      h('p', {}, 'Mets sur ton étagère les enquêtes qui te tentent. En retirer une n\'efface ni ta partie ni tes solutions.'),
      h('label', { class: 'ask' }, 'Chercher', field),
      // Sans votes, il n'y a rien à classer.
      SERVICE !== '' && h('label', { class: 'pick' }, order, h('span', {}, 'Les mieux notées d\'abord')),
      said, count, list, small].filter((x) => x !== false)))
    void arrive(said, list, () => {}, draw)
  }

  // ---------- Boîte à idées ----------

  const nameOf = (x: Idea): string => x.title || 'Sans titre'
  const missing = (x: Idea): string[] => NAMES.filter((n) => !x[n]).map((n) => FIELDS[n].toLowerCase())

  function create(idea: Idea, from?: string): void {
    const mine: MyIdea = { ...Object.fromEntries(NAMES.map((x) => [x, idea[x]])) as Idea, ...(from && { from }), id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }
    writeIdeas([mine, ...readIdeas()])
    edit(mine)
    t.enter()
  }

  const summary = (x: MyIdea): HTMLElement => h('div', { class: 'mini' },
    h('p', {}, h('b', {}, nameOf(x))),
    x.place !== '' && h('p', {}, x.place),
    x.sent ? h('p', { class: 'small' }, `Proposée le ${x.sent}.`) : missing(x).length > 0 && h('p', { class: 'small' }, `À compléter : ${missing(x).join(', ')}.`))

  /** La moyenne se met à jour dès que la note est partie. */
  function rated(key: string, title: string): HTMLElement {
    const box: HTMLElement = h('div', {}, score(key), vote(key, title, () => box.querySelector('[data-score]')!.replaceWith(score(key))))
    return box
  }

  function ideas(): void {
    const mine = readIdeas()
    const received = h('textarea', { rows: '4' })
    const wrong = h('p', { role: 'status' })
    const said = h('p', { class: 'small', role: 'status' })
    const card = (x: Shared): HTMLElement => h('article', { class: 'idea', 'data-key': `vote-${x.id}` },
      t.heading('h2', nameOf(x)),
      ...NAMES.filter((n) => n !== 'title').map((n) => h('p', {}, h('b', {}, `${FIELDS[n]} : `), x[n] || h('i', {}, 'à inventer'))),
      x.author && h('p', { class: 'small' }, `Proposée par ${x.author}`),
      rated(`idee:${x.id}`, nameOf(x)),
      t.button('Compléter cette idée', () => create(x, x.id), { 'aria-label': `Compléter : ${nameOf(x)}` }))
    const list = h('div', { class: 'books' })
    let shownIdeas: string[] = []
    const draw = (): void => {
      const all = byScore(shared(), votes(), (x) => `idee:${x.id}`)
      shownIdeas = all.map((x) => x.id)
      list.replaceChildren(...all.map(card))
    }
    draw()
    t.show(h('main', { class: 'page' },
      back('← Étagère', t.toShelf),
      t.heading('h1', 'Idées'),
      tabs('idees'),
      h('p', {}, `Quelle enquête voudrais-tu jouer ensuite ? Donne tes étoiles.${SERVICE === '' ? ' Pour l\'instant, elles restent sur cet appareil.' : ''}`),
      said, list,
      t.heading('h2', 'Et la tienne ?'),
      h('p', {}, SERVICE === '' ? 'Une idée tient en cinq lignes. Remplis ce que tu sais, puis envoie-la à quelqu\'un pour la suite.' : 'Une idée tient en cinq lignes. Remplis-les, puis propose-la. Elle paraîtra ici après relecture.'),
      h('div', { class: 'stack' },
        t.button('Écrire mon idée', () => create(emptyIdea()), { class: 'main' })),
      mine.length > 0 && t.heading('h2', 'Tes idées'),
      ...mine.map((x) => h('div', { class: 'mine' }, summary(x), t.button('Ouvrir', () => { edit(x); t.enter() }, { 'data-key': `idee-${x.id}`, 'aria-label': `Ouvrir : ${nameOf(x)}` }))),
      t.heading('h2', 'Une idée reçue'),
      h('label', { class: 'ask' }, 'Colle ici le texte qu\'on t\'a envoyé', received),
      t.button('Ajouter cette idée', () => {
        const idea = textToIdea(received.value)
        if (idea) create(idea)
        else wrong.textContent = 'Je ne reconnais pas ce texte. Il doit garder ses débuts de ligne, comme « Où et quand : ».'
      }, { 'data-key': 'recue' }),
      wrong,
      h('p', { class: 'small' }, 'Rien n\'est envoyé tout seul : partage ton idée depuis sa page.')))
    void arrive(said, list, () => {
      // On lit ou on note déjà : rien ne bouge, les nouvelles idées viennent à la fin.
      const fresh = shared().filter((x) => !shownIdeas.includes(x.id))
      shownIdeas.push(...fresh.map((x) => x.id))
      list.append(...fresh.map(card))
    }, draw)
  }

  function edit(idea: MyIdea): void {
    const keep = (): void => writeIdeas(readIdeas().map((x) => x.id === idea.id ? idea : x))
    const lines = NAMES.map((name) => {
      const box = h('textarea', { rows: name === 'title' ? '1' : '2', maxlength: String(longest(name)), input: () => { idea[name] = box.value; delete idea.token; keep() } })
      box.value = idea[name]
      return h('label', { class: 'ask' }, FIELDS[name], box)
    })
    t.show(h('main', { class: 'page' },
      back('← Idées', () => { ideas(); t.enter() }),
      t.heading('h1', 'Ton idée'),
      h('p', { class: 'small', role: 'status' }, idea.sent ? `Proposée le ${idea.sent}. Elle paraîtra après relecture, si elle est retenue. Ce que tu changes maintenant reste ici.` : 'Elle s\'enregistre toute seule. Laisse vide ce que tu ne sais pas encore.'),
      h('p', { class: 'small' }, 'Un vol, une lettre, un malentendu : il ne faut ni mort ni menteur. Pas d\'enfant victime, pas de violence sexuelle, pas de torture, pas de haine contre un groupe de gens.'),
      ...lines,
      h('div', {}, h('p', {}, 'Ta note'), starRow(nameOf(idea), () => readStars(`idee:${idea.id}`), (n) => writeStars(`idee:${idea.id}`, n))),
      h('div', { class: 'stack' },
        SERVICE !== '' && !idea.sent && t.button('Proposer mon idée', () => offer(idea), { class: 'main', 'data-key': 'proposer' }),
        t.button('Partager cette idée', () => t.offer({
          text: ideaToText(idea), title: nameOf(idea), covers: [],
          lines: ['Une idée d\'enquête', ...NAMES.filter((n) => n !== 'title' && idea[n]).map((n) => `${FIELDS[n]} : ${idea[n]}`)],
        }), { 'data-key': 'partager' }),
        t.button('Supprimer cette idée', () => t.dialog('Supprimer cette idée ?', [h('p', {}, 'Elle disparaît de cet appareil.')],
          t.button('Supprimer', () => {
            t.close()
            writeIdeas(readIdeas().filter((x) => x.id !== idea.id))
            writeStars(`idee:${idea.id}`, 0)
            ideas()
            t.enter()
          }, { class: 'main' }), t.button('Garder', t.close)), { 'data-key': 'supprimer' }))))
  }

  /** L'envoi se confirme : on sait où l'idée va et sous quelle licence. */
  function offer(idea: MyIdea): void {
    const missed = notReady(idea)
    if (missed.length > 0) {
      t.dialog('Pas encore prête', [h('p', {}, `À remplir avant de la proposer : ${missed.map((x) => FIELDS[x].toLowerCase()).join(', ')}. Il faut au moins 3 lettres par ligne, et 80 au plus pour le titre.`)], t.button('Compléter', t.close, { class: 'main' }))
      return
    }
    const name = h('input', { type: 'text', maxlength: '60', autocomplete: 'off' })
    const said = h('p', { role: 'status' })
    const go = t.button('Envoyer', async () => {
      if (go.getAttribute('aria-disabled')) return
      go.setAttribute('aria-disabled', 'true')
      said.textContent = 'Envoi…'
      idea.token ??= newToken()
      const save = (): void => writeIdeas(readIdeas().map((x) => x.id === idea.id ? idea : x))
      save()
      const refusal = await propose(idea, idea.token, name.value, idea.from)
      go.removeAttribute('aria-disabled')
      if (refusal) { said.textContent = refusal; return }
      idea.sent = new Date().toLocaleDateString('fr')
      save()
      if (!go.isConnected) return
      t.close()
      edit(idea)
      t.enter()
      t.say('Idée envoyée. Merci !')
    }, { class: 'main' })
    t.dialog('Proposer ton idée ?', [
      h('p', {}, 'Elle part vers kestrafell.com pour être relue. Si elle est retenue, tout le monde pourra la lire, voter et la compléter.'),
      h('label', { class: 'ask' }, 'Nom à citer, si tu veux (il sera public)', name),
      h('p', { class: 'small' }, 'Envoie seulement une idée à toi, sans enfant victime ni acte montré en exemple. Tu acceptes qu\'elle soit corrigée et partagée sous la même licence que le jeu, GPL 3 ou ultérieure.'), said,
    ], go, t.button('Pas maintenant', t.close))
  }

  return { catalogue: () => { catalogue(); t.enter() }, ideas: () => { ideas(); t.enter() } }
}
