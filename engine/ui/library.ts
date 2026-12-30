// SPDX-License-Identifier: GPL-3.0-or-later
import { canDraw, drawField, drawIdea, emptyIdea, FIELDS, ideaToText, LONGEST, NAMES, textToIdea, type Idea } from '../rules/ideas'
import { searchCases } from '../rules/search'
import type { Case } from '../rules/types'
import { byScore, scoreOf, scoreText, type Votes } from '../rules/votes'
import received from '../../votes/votes.json'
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

const VOTES: Votes = received
/** Les étoiles reçues de tous, puis la sienne. */
function score(key: string): HTMLElement {
  const all = scoreOf(VOTES, key)
  const mine = readStars(key)
  return h('span', { class: 'score' }, h('span', { class: all ? 'got' : 'small' }, all ? scoreText(all) : 'Pas encore de vote reçu'),
    mine > 0 && h('span', { class: 'small' }, `Ta note : ${plural(mine, 'étoile', 'étoiles')}`))
}

/** Cinq étoiles. Toucher sa propre note l'efface. */
export function stars(key: string, title: string): HTMLElement {
  const row = h('div', { class: 'stars', role: 'group', 'aria-label': `Ta note pour ${title}` })
  const draw = (focus?: number): void => {
    const mine = readStars(key)
    row.replaceChildren(...[1, 2, 3, 4, 5].map((n) => h('button', {
      type: 'button', 'aria-label': plural(n, 'étoile sur 5', 'étoiles sur 5'), 'aria-pressed': String(n === mine),
      click: () => { writeStars(key, n === mine ? 0 : n); draw(n) },
    }, n <= mine ? '★' : '☆')))
    if (focus) (row.children[focus - 1] as HTMLElement).focus()
  }
  draw()
  return row
}

export function library(t: Tools): { catalogue: () => void } {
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
      const found = best ? byScore(some, VOTES, (c) => `enquete:${c.id}`) : some
      count.textContent = found.length === 0 ? 'Aucune enquête ne correspond. Essaie un lieu, une année ou un métier.' : plural(found.length, 'enquête', 'enquêtes')
      list.replaceChildren(...found.map(row))
    }
    function row(c: Case): HTMLElement {
      const here = onShelf(t.cases).includes(c)
      const toggle = t.button(here ? 'Retirer de l\'étagère' : 'Ajouter à l\'étagère', () => {
        putOnShelf(t.cases, c, !here)
        draw()
        t.say(here ? `${c.title} n'est plus sur ton étagère. Tes parties sont gardées.` : `${c.title} est sur ton étagère.`)
        list.querySelector<HTMLElement>(`[data-key="ranger-${c.id}"]`)?.focus()
      }, { 'data-key': `ranger-${c.id}`, 'aria-label': `${here ? 'Retirer' : 'Ajouter'} : ${c.title}` })
      return h('div', { class: 'book' },
        h('button', { type: 'button', class: 'open', 'data-key': `catalogue-${c.id}`, click: () => t.openCase(c) },
          h('img', { src: t.cover(c), alt: '', width: '900', height: '1200' }),
          h('span', {}, h('b', {}, c.title), h('span', {}, c.summary),
            score(`enquete:${c.id}`),
            load(c) && h('span', { class: 'tag' }, 'Partie en cours'))),
        toggle)
    }

    draw()
    t.show(h('main', { class: 'page' },
      back('← Étagère', t.toShelf),
      t.heading('h1', 'Catalogue'),
      h('p', {}, 'Choisis ce qui reste sur ton étagère. Retirer une enquête n\'efface ni ta partie ni tes solutions.'),
      h('label', { class: 'ask' }, 'Chercher', field),
      h('label', { class: 'pick' }, order, h('span', {}, 'Les mieux notées d\'abord')),
      count, list,
      t.heading('h2', 'La prochaine enquête'),
      h('p', {}, 'Tire une idée au sort, écris la tienne, ou complète celle de quelqu\'un.'),
      t.button('Ouvrir la boîte à idées', () => { ideas(); t.enter() }, { 'data-key': 'idees' })))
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

  function ideas(): void {
    const mine = readIdeas()
    const received = h('textarea', { rows: '4' })
    const wrong = h('p', { role: 'status' })
    t.show(h('main', { class: 'page' },
      back('← Catalogue', () => { catalogue(); t.enter() }),
      t.heading('h1', 'La boîte à idées'),
      h('p', {}, 'Une idée tient en cinq lignes. Remplis ce que tu sais, puis envoie-la à quelqu\'un pour la suite.'),
      h('div', { class: 'stack' },
        t.button('Tirer une idée au sort', () => create(drawIdea(Math.random)), { class: 'main' }),
        t.button('Écrire la mienne', () => create(emptyIdea()))),
      mine.length > 0 && t.heading('h2', 'Tes idées'),
      ...mine.map((x) => h('div', { class: 'idea' }, summary(x), t.button('Ouvrir', () => { edit(x); t.enter() }, { 'data-key': `idee-${x.id}`, 'aria-label': `Ouvrir : ${nameOf(x)}` }))),
      SHARED.length > 0 && t.heading('h2', 'Les idées de la série'),
      ...byScore(SHARED, VOTES, (x) => `idee:${x.id}`).map((x) => h('div', { class: 'idea' }, summary(x), score(`idee:${x.id}`), stars(`idee:${x.id}`, nameOf(x)),
        t.button('Lire et compléter', () => create(x), { 'aria-label': `Lire et compléter : ${nameOf(x)}` }))),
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
      return h('div', {}, h('label', { class: 'ask' }, FIELDS[name], box),
        canDraw(name) && t.button('Tirer au sort', () => {
          box.value = idea[name] = drawField(name, idea[name], Math.random)
          keep()
          t.say(`${FIELDS[name]} : ${box.value}`)
        }, { 'aria-label': `Tirer au sort : ${FIELDS[name]}` }))
    })
    t.show(h('main', { class: 'page' },
      back('← Boîte à idées', () => { ideas(); t.enter() }),
      t.heading('h1', 'Ton idée'),
      h('p', { class: 'small' }, 'Elle s\'enregistre toute seule. « Tirer au sort » remplace la ligne.'),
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

  return { catalogue: () => { catalogue(); t.enter() } }
}
