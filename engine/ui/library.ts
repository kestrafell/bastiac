// SPDX-License-Identifier: GPL-3.0-or-later
import { emptyIdea, FIELDS, ideaToText, LONGEST, NAMES, textToIdea, type Idea } from '../rules/ideas'
import { searchCases } from '../rules/search'
import type { Case } from '../rules/types'
import { byScore, scoreOf, scoreText } from '../rules/votes'
import { refresh, send, sentNote, SERVICE, votes } from './ballot'
import { h } from './dom'
import { load, onShelf, putOnShelf, readIdeas, readStars, writeIdeas, writeStars, type MyIdea } from './save'

/** Ce que l'écran principal prête au catalogue. */
export interface Tools {
  cases: Case[]
  show: (...children: Node[]) => void
  enter: () => void
  toShelf: () => void
  openCase: (c: Case) => void
  cover: (c: Case) => string
  button: (text: string, act: () => void, props?: Record<string, string>) => HTMLButtonElement
  heading: (tag: 'h1' | 'h2', text: string) => HTMLElement
  dialog: (title: string, body: Node[], ...buttons: HTMLButtonElement[]) => HTMLElement
  close: () => void
  copyButton: (text: string, content: () => string) => HTMLElement
  say: (text: string) => void
}

/** Les idées du dépôt : un fichier texte chacune, au format de `ideaToText`. */
const FILES = import.meta.glob<string>('../../ideas/*.txt', { eager: true, import: 'default', query: '?raw' })
const SHARED = Object.entries(FILES).flatMap(([path, text]) => {
  const idea = textToIdea(text)
  return idea ? [{ id: path.split('/').pop()!.replace('.txt', ''), ...idea }] : []
})

const plural = (n: number, one: string, many: string): string => `${n} ${n > 1 ? many : one}`

/** Les étoiles reçues de tous, puis la sienne. */
function score(key: string): HTMLElement {
  const all = scoreOf(votes(), key)
  const mine = readStars(key)
  return h('span', { class: 'score' }, h('span', { class: all ? 'got' : 'small' }, all ? scoreText(all) : 'Pas encore de vote reçu'),
    mine > 0 && h('span', { class: 'small' }, `Ta note : ${plural(mine, 'étoile', 'étoiles')}`))
}

/** Cinq étoiles. Toucher sa propre note l'efface. */
export const stars = (key: string, title: string, changed: () => void = () => {}): HTMLElement =>
  starRow(title, () => readStars(key), (n) => { writeStars(key, n); changed() })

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
    const ok = await send(key, note)
    button.removeAttribute('aria-disabled')
    said.textContent = !ok ? 'La note n\'est pas partie. Vérifie ta connexion, puis réessaie.' : note === 0 ? 'Ta note est retirée.' : 'Note envoyée. Merci !'
    draw()
    if (ok) received()
  } })
  const draw = (): void => {
    const mine = readStars(key)
    const sent = sentNote(key)
    button.hidden = mine === sent
    button.textContent = mine === 0 ? 'Retirer ma note envoyée' : sent === 0 ? 'Envoyer ma note' : 'Envoyer ma nouvelle note'
  }
  const row = stars(key, title, () => { said.textContent = ''; draw() })
  draw()
  return SERVICE === '' ? row : h('div', { class: 'vote' }, row, button, said)
}

/** Le nombre d'idées ouvertes au vote. */
export const IDEAS = SHARED.length

export function library(t: Tools): { catalogue: () => void; ideas: () => void } {
  /** Les deux moitiés du catalogue. */
  const tabs = (here: 'enquetes' | 'idees'): HTMLElement => h('nav', { class: 'tabs', 'aria-label': 'Catalogue' },
    ...([['enquetes', `Enquêtes (${t.cases.length})`, catalogue], ['idees', `Idées (${IDEAS})`, ideas]] as const).map(([id, text, open]) =>
      t.button(text, () => { open(); t.enter() }, { 'data-key': `onglet-${id}`, ...(id === here && { 'aria-current': 'page' }) })))

  const back = (text: string, act: () => void): HTMLElement => h('div', { class: 'top' }, t.button(text, act, { class: 'plain' }))
  let query = ''
  let best = false

  function catalogue(): void {
    const count = h('p', { class: 'small', role: 'status' })
    const list = h('div', { class: 'books' })
    const field = h('input', { type: 'search', 'data-key': 'recherche', autocomplete: 'off', input: () => { query = field.value; draw() } })
    field.value = query
    const order = h('input', { type: 'checkbox', change: () => { best = order.checked; draw() } })
    order.checked = best

    function draw(): void {
      const some = searchCases(t.cases, query)
      const found = best ? byScore(some, votes(), (c) => `enquete:${c.id}`) : some
      count.textContent = found.length === 0 ? 'Aucune enquête ne correspond. Essaie un lieu, une année ou un métier.' : plural(found.length, 'enquête', 'enquêtes')
      list.replaceChildren(...found.map(row))
    }
    function row(c: Case): HTMLElement {
      const here = onShelf(t.cases).includes(c)
      const toggle = t.button(here ? 'Retirer de l\'étagère' : 'Ajouter à l\'étagère', () => {
        const move = (): void => {
          putOnShelf(t.cases, c, !here)
          draw()
          t.say(here ? `${c.title} n'est plus sur ton étagère. Tes parties sont gardées.` : `${c.title} est sur ton étagère.`)
          list.querySelector<HTMLElement>(`[data-key="ranger-${c.id}"]`)?.focus()
        }
        if (here && readStars(`enquete:${c.id}`) === 0) farewell(c, move)
        else move()
      }, { 'data-key': `ranger-${c.id}`, 'aria-label': `${here ? 'Retirer' : 'Ajouter'} : ${c.title}` })
      return h('div', { class: 'book' },
        h('button', { type: 'button', class: 'open', 'data-key': `catalogue-${c.id}`, click: () => t.openCase(c) },
          h('img', { src: t.cover(c), alt: '', width: '900', height: '1200' }),
          h('span', {}, h('b', {}, c.title), h('span', {}, c.summary),
            score(`enquete:${c.id}`),
            load(c) && h('span', { class: 'tag' }, 'Partie en cours'))),
        toggle)
    }

    /** Avant de quitter l'étagère, une enquête sans note en demande une. On peut refuser. */
    function farewell(c: Case, move: () => void): void {
      const key = `enquete:${c.id}`
      let note = 0
      const leave = (): void => { t.close(); move() }
      const valid = t.button(SERVICE === '' ? 'Valider ma note et retirer' : 'Envoyer ma note et retirer', async () => {
        writeStars(key, note)
        leave()
        if (SERVICE === '') return
        const ok = await send(key, note)
        draw()
        t.say(ok ? 'Note envoyée. Merci !' : 'La note n\'est pas partie. Tu pourras la renvoyer depuis la page de l\'enquête.')
      }, { class: 'main' })
      valid.disabled = true
      t.dialog(`Retirer « ${c.title} » ?`, [
        h('p', {}, 'Avant de la ranger, combien d\'étoiles lui donnes-tu ?'),
        starRow(c.title, () => note, (n) => { note = n; valid.disabled = n === 0 }),
      ], valid, t.button('Retirer sans noter', leave), t.button('Garder sur l\'étagère', t.close))
    }

    const latest = t.button('Voir les dernières étoiles', async () => {
      count.textContent = 'Un instant…'
      const ok = await refresh()
      draw()
      if (!ok) count.textContent = 'Les étoiles ne répondent pas. Voici les dernières connues.'
    }, { 'data-key': 'dernieres' })
    draw()
    t.show(h('main', { class: 'page' },
      back('← Étagère', t.toShelf),
      t.heading('h1', 'Catalogue'),
      tabs('enquetes'),
      h('p', {}, 'Choisis ce qui reste sur ton étagère. Retirer une enquête n\'efface ni ta partie ni tes solutions.'),
      h('label', { class: 'ask' }, 'Chercher', field),
      h('label', { class: 'pick' }, order, h('span', {}, 'Les mieux notées d\'abord')),
      SERVICE !== '' && latest, count, list))
  }

  // ---------- Boîte à idées ----------

  const nameOf = (x: Idea): string => x.title || 'Sans titre'
  const missing = (x: Idea): string[] => NAMES.filter((n) => !x[n]).map((n) => FIELDS[n].toLowerCase())

  function create(idea: Idea): void {
    const mine: MyIdea = { ...idea, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }
    writeIdeas([mine, ...readIdeas()])
    edit(mine)
    t.enter()
  }

  const summary = (x: MyIdea): HTMLElement => h('div', { class: 'mini' },
    h('p', {}, h('b', {}, nameOf(x))),
    x.place !== '' && h('p', {}, x.place),
    missing(x).length > 0 && h('p', { class: 'small' }, `À compléter : ${missing(x).join(', ')}.`))

  /** La moyenne se met à jour dès que la note est partie. */
  function rated(key: string, title: string): HTMLElement {
    let shown = score(key)
    const box = h('div', {}, shown, vote(key, title, () => { const now = score(key); shown.replaceWith(now); shown = now }))
    return box
  }

  function ideas(): void {
    const mine = readIdeas()
    const received = h('textarea', { rows: '4' })
    const wrong = h('p', { role: 'status' })
    const said = h('p', { class: 'small', role: 'status' })
    const latest = SERVICE !== '' && t.button('Voir les dernières étoiles', async () => {
      said.textContent = 'Un instant…'
      if (await refresh()) ideas()
      else said.textContent = 'Les étoiles ne répondent pas. Voici les dernières connues.'
    }, { 'data-key': 'dernieres' })
    t.show(h('main', { class: 'page' },
      back('← Étagère', t.toShelf),
      t.heading('h1', 'Idées'),
      tabs('idees'),
      h('p', {}, 'Quelle enquête voudrais-tu jouer ensuite ? Donne tes étoiles.'),
      latest, said,
      ...byScore(SHARED, votes(), (x) => `idee:${x.id}`).map((x) => h('article', { class: 'idea', 'data-key': `vote-${x.id}` },
        t.heading('h2', nameOf(x)),
        ...NAMES.filter((n) => n !== 'title').map((n) => h('p', {}, h('b', {}, `${FIELDS[n]} : `), x[n] || h('i', {}, 'à inventer'))),
        rated(`idee:${x.id}`, nameOf(x)),
        t.button('Compléter cette idée', () => create(x), { 'aria-label': `Compléter : ${nameOf(x)}` }))),
      t.heading('h2', 'Et la tienne ?'),
      h('p', {}, 'Une idée tient en cinq lignes. Remplis ce que tu sais, puis envoie-la à quelqu\'un pour la suite.'),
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
      h('p', { class: 'small' }, 'Rien n\'est envoyé tout seul : copie ton idée pour la partager.')))
  }

  function edit(idea: MyIdea): void {
    const keep = (): void => writeIdeas(readIdeas().map((x) => x.id === idea.id ? idea : x))
    const lines = NAMES.map((name) => {
      const box = h('textarea', { rows: name === 'title' ? '1' : '2', maxlength: String(LONGEST), input: () => { idea[name] = box.value; keep() } })
      box.value = idea[name]
      return h('label', { class: 'ask' }, FIELDS[name], box)
    })
    t.show(h('main', { class: 'page' },
      back('← Idées', () => { ideas(); t.enter() }),
      t.heading('h1', 'Ton idée'),
      h('p', { class: 'small' }, 'Elle s\'enregistre toute seule. Laisse vide ce que tu ne sais pas encore.'),
      ...lines,
      h('div', {}, h('p', {}, 'Ta note'), stars(`idee:${idea.id}`, nameOf(idea))),
      h('div', { class: 'stack' },
        t.copyButton('Copier pour l\'envoyer', () => ideaToText(idea)),
        t.button('Supprimer cette idée', () => t.dialog('Supprimer cette idée ?', [h('p', {}, 'Elle disparaît de ce téléphone.')],
          t.button('Supprimer', () => {
            t.close()
            writeIdeas(readIdeas().filter((x) => x.id !== idea.id))
            writeStars(`idee:${idea.id}`, 0)
            ideas()
            t.enter()
          }, { class: 'main' }), t.button('Garder', t.close)), { 'data-key': 'supprimer' }))))
  }

  return { catalogue: () => { catalogue(); t.enter() }, ideas: () => { ideas(); t.enter() } }
}
