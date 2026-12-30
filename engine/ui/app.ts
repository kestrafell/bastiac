// SPDX-License-Identifier: GPL-3.0-or-later
import './style.css'
import { manoir } from '../../cases/manoir/case'
import { drawParty, parseCode } from '../rules/party'
import {
  archive, canAccuse, cardsOf, confront, contradictionOf, CREDIBILITY, observe, pin, PLACES, restore, start,
  type Outcome, type Session,
} from '../rules/session'
import type { ClashType, Party, ShownCard } from '../rules/types'
import { AXES, judge, truthOf, type Answer } from '../rules/verdict'
import { HELLO, OVER_LINE, VERDICT_LINES, VERDICT_TITLES, WRONG_LINES } from './bastiac'
import { h } from './dom'
import { forget, load, save } from './save'
import { followSwipe, type Direction } from './swipe'

const c = manoir
const app = document.getElementById('app')!
const live = document.getElementById('live')!

const TYPES: Record<ClashType, string> = {
  chronologique: '⏱ Chronologie', spatiale: '⌂ Lieu ou objet', linguistique: '✎ Mots', motif: '⚑ Motif',
}
const KINDS = { dit: '❝ Dit ou écrit', constat: '◉ Constaté' }

let s: Session
/** Ce que le prochain toucher sur le tableau veut dire. */
let picking: { why: 'confronter' | 'place' | 'reprise'; card: string } | undefined
let note = ''

const say = (text: string): void => { note = text; live.textContent = text }
const card = (id: string): ShownCard => cardsOf(c, s).get(id)!
const speakerOf = (x: ShownCard): string | undefined => c.suspects.find((p) => p.id === x.speaker)?.name
const label = (x: ShownCard): string => x.speaker ? `${x.title}, ${speakerOf(x)}` : x.title
const hasMark = (id: string): boolean => card(id).detail !== undefined && !s.observed.includes(id)

function button(text: string, act: () => void, props: Parameters<typeof h>[1] = {}): HTMLButtonElement {
  return h('button', { type: 'button', click: act, ...props }, text)
}

/** Remplace l'écran, et rend le focus à l'élément équivalent. */
function show(...children: (Node | false | undefined)[]): void {
  const key = document.activeElement?.closest<HTMLElement>('[data-key]')?.dataset.key
  app.replaceChildren(...children.filter((x): x is Node => !!x))
  const same = key && app.querySelector<HTMLElement>(`[data-key="${key}"]:not([disabled])`)
  if (same) same.focus({ preventScroll: true })
  else if (key) app.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true })
}

const heading = (tag: 'h1' | 'h2', text: string): HTMLElement => h(tag, { tabindex: '-1' }, text)

// ---------- Accueil ----------

function home(): void {
  document.querySelector('dialog')?.remove()
  picking = undefined
  const code = /^#partie=(.*)$/.exec(location.hash)?.[1]
  const sent = code === undefined ? undefined : parseCode(c, code)
  const saved = load(c)
  show(
    h('main', { class: 'page' },
      h('p', { class: 'small' }, 'Bastiac. Prototype gris'),
      heading('h1', c.title),
      code !== undefined && !sent && h('p', { class: 'alert', role: 'alert' }, 'Ce lien de partie est abîmé, ou vient d\'une autre version. Tu peux commencer une partie neuve.'),
      h('p', {}, c.intro),
      h('p', { class: 'bastiac' }, `Bastiac : ${HELLO}`),
      h('p', { class: 'rule' }, 'Ce que quelqu\'un dit ou écrit peut être faux. Ce que tu constates est toujours vrai.'),
      h('ul', {},
        h('li', {}, h('b', {}, '→ Droite'), ` : épingler au tableau. Il y a ${PLACES} places.`),
        h('li', {}, h('b', {}, '← Gauche'), ' : archiver. Tu peux relire, mais reprendre une carte coûte 1 point.'),
        h('li', {}, h('b', {}, '↓ Bas'), ' : observer le détail d\'une carte marquée ●. Gratuit.'),
        h('li', {}, h('b', {}, '↑ Haut'), ' : confronter à une carte épinglée. Si rien ne se contredit, tu perds 3 points.')),
      h('p', {}, `Tu as ${CREDIBILITY} points de crédibilité. À zéro, il faut accuser. Trois personnes mentent, une seule a tué. À la fin, dis qui, comment et pourquoi.`),
      h('div', { class: 'stack' },
        sent && button('Jouer la partie reçue', () => begin(sent), { class: 'main' }),
        saved && button('Reprendre ma partie', () => { s = saved; note = ''; play() }, { class: 'main' }),
        button(saved || sent ? 'Commencer une partie neuve' : 'Commencer', () => begin(drawParty(c, Math.random)), { class: saved || sent ? '' : 'main' }))))
}

function begin(p: Party): void {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  s = start(c, p, Math.random)
  picking = undefined
  save(s)
  say('')
  play()
  app.querySelector<HTMLElement>('h2')?.focus()
  scrollTo(0, 0)
}

// ---------- Partie ----------

function apply(o: Outcome): void {
  s = o.state
  save(s)
}

function play(): void {
  const top = s.pile[0]
  const x = top === undefined ? undefined : card(top)
  const choosing = picking !== undefined
  const left = s.pile.length + s.second.length
  const view = x && h('article', { class: `card ${x.kind}`, 'data-card': x.id },
    h('p', { class: 'kind' }, KINDS[x.kind]),
    heading('h2', x.title),
    x.speaker !== undefined && h('p', { class: 'speaker' }, speakerOf(x)!),
    h('p', {}, x.text),
    x.detail !== undefined && (s.observed.includes(x.id)
      ? h('p', { class: 'detail' }, x.detail)
      : h('p', { class: 'mark' }, '● Un détail à observer')))
  if (view && !choosing && !s.over) followSwipe(view, (d) => act(d))

  show(
    h('header', {},
      h('span', {}, c.title),
      h('span', { class: 'cred', role: 'img', 'aria-label': `Crédibilité : ${s.credibility} sur ${CREDIBILITY}` },
        `${'■'.repeat(s.credibility)}${'□'.repeat(CREDIBILITY - s.credibility)}`)),
    h('main', { class: 'play' },
      s.over
        ? h('div', { class: 'card' }, heading('h2', 'Plus de crédibilité'), h('p', { class: 'bastiac' }, `Bastiac : ${OVER_LINE}`), h('p', {}, 'Relis ton carnet et tes cartes, puis accuse.'), top !== undefined && full(top))
        : view ?? h('div', { class: 'card' }, heading('h2', 'Tout est trié'), h('p', {}, 'Tu peux encore confronter des cartes du tableau, ou en reprendre aux archives. Sinon, accuse.')),
      h('p', { class: 'note' }, note || (left > 0 ? `${left} carte${left > 1 ? 's' : ''} à trier` : '')),
      choosing
        ? h('div', { class: 'moves one' }, button('Annuler', cancel, { 'data-key': 'annuler' }))
        : h('div', { class: 'moves' },
          move('gauche', '←', 'Archiver', !x || s.over),
          move('bas', '↓', 'Observer', !x || s.over || !hasMark(x.id)),
          move('haut', '↑', 'Confronter', !x || s.over),
          move('droite', '→', 'Épingler', !x || s.over)),
      h('section', { class: `board${choosing ? ' choosing' : ''}`, 'aria-label': 'Tableau' },
        ...Array.from({ length: PLACES }, (_, i) => {
          const id = s.board[i]
          if (id === undefined) return h('span', { class: 'slot' }, '·')
          const y = card(id)
          return h('button', { type: 'button', class: `slot ${y.kind}`, 'data-key': `carte-${id}`, disabled: picking?.card === id, click: () => touch(id) },
            h('small', {}, y.kind === 'dit' ? '❝' : '◉', hasMark(id) ? ' ●' : ''), ' ', label(y))
        }))),
    h('footer', {},
      button(`Archives (${s.archive.length})`, () => archives(), { 'data-key': 'archives', disabled: choosing }),
      button(`Carnet (${s.found.length})`, () => notebook(), { 'data-key': 'carnet', disabled: choosing }),
      button('Accuser', accuse, { 'data-key': 'accuser', disabled: choosing || !canAccuse(s), class: s.over || !x ? 'main' : '' })))
  if (view) view.classList.toggle('tall', document.documentElement.scrollHeight > innerHeight + 8)
}

const move = (d: Direction, sign: string, text: string, disabled: boolean): HTMLElement =>
  h('button', { type: 'button', 'data-key': d, disabled, click: () => act(d) }, h('b', { 'aria-hidden': 'true' }, sign), ' ', text)

function cancel(): void {
  picking = undefined
  say('')
  play()
}

function act(d: Direction): void {
  const id = s.pile[0]
  if (id === undefined || s.over || picking) return
  if (d === 'gauche') { apply(archive(s)); say('') }
  if (d === 'bas') look(id)
  if (d === 'haut') chooseFor(id)
  if (d === 'droite') {
    const o = pin(s)
    if (o.result === 'plein') { picking = { why: 'place', card: id }; say('Tableau plein. Quelle carte part aux archives ?') }
    else { apply(o); say('') }
  }
  play()
}

function look(id: string): void {
  const o = observe(c, s, id)
  if (o.result !== 'fait') return say('Rien de plus à observer sur cette carte.')
  apply(o)
  say(card(id).detail!)
  note = ''
}

function chooseFor(id: string): void {
  if (s.board.every((x) => x === id)) return say('Épingle d\'abord une carte : c\'est à elle que tu confronteras les autres.')
  picking = { why: 'confronter', card: id }
  say('Confronter à quelle carte du tableau ?')
}

/** Une carte du tableau a été touchée. */
function touch(id: string): void {
  if (!picking) return read(id)
  const { why, card: source } = picking
  if (why === 'confronter') return oppose(source, id)
  picking = undefined
  apply(why === 'place' ? pin(s, id) : restore(s, source, id))
  say(why === 'place' ? '' : 'Carte reprise. Tu perds 1 point.')
  play()
}

// ---------- Fenêtres ----------

/** Le bouton qui a ouvert la fenêtre, pour y revenir ensuite. */
let opener: string | undefined

function dialog(title: string, body: (Node | false | undefined)[], ...buttons: HTMLButtonElement[]): HTMLDialogElement {
  // Une fenêtre fermée reste un instant dans la page : seule une fenêtre ouverte compte.
  const before = document.querySelector('dialog')
  before?.remove()
  if (!before?.open) opener = document.activeElement?.closest<HTMLElement>('[data-key]')?.dataset.key
  const box = h('dialog', { 'aria-label': title }, heading('h2', title), ...body, h('div', { class: 'stack' }, ...buttons))
  box.addEventListener('close', () => {
    if (!box.isConnected) return
    box.remove()
    const target = app.querySelector<HTMLElement>(`[data-key="${opener}"]:not([disabled])`) ?? app.querySelector<HTMLElement>('h2, h1')
    target?.focus({ preventScroll: true })
  })
  document.body.append(box)
  box.showModal()
  box.querySelector('h2')!.focus()
  box.scrollTop = 0
  return box
}

const close = (): void => document.querySelector('dialog')?.close()

const full = (id: string): HTMLElement => {
  const x = card(id)
  return h('div', { class: `mini ${x.kind}`, 'data-card': id },
    h('p', { class: 'kind' }, KINDS[x.kind]), h('p', {}, h('b', {}, label(x))), h('p', {}, x.text),
    x.detail !== undefined && h('p', { class: s.observed.includes(id) ? 'detail' : 'mark' }, s.observed.includes(id) ? x.detail : '● Un détail à observer'))
}

function read(id: string): void {
  dialog('Carte épinglée', [full(id)],
    ...(hasMark(id) && !s.over ? [button('Observer', () => { look(id); play(); read(id) })] : []),
    ...(s.over ? [] : [button('Confronter à une autre épinglée', () => { close(); chooseFor(id); play() })]),
    button('Fermer', close))
}

/** Les deux cartes côte à côte, avant de risquer sa crédibilité. */
function oppose(a: string, b: string): void {
  const marks = [a, b].filter(hasMark)
  dialog('Ces deux cartes se contredisent ?', [full(a), full(b)],
    ...marks.map((id) => button(`Observer : ${card(id).title}`, () => { look(id); play(); oppose(a, b) })),
    ...(marks.length > 0 ? [] : [button('Confronter', () => settle(a, b), { class: 'main' })]),
    button('Annuler', () => { close(); cancel() }))
    .addEventListener('cancel', cancel)
}

function settle(a: string, b: string): void {
  const o = confront(c, s, a, b)
  const cost = s.credibility - o.state.credibility
  apply(o)
  picking = undefined
  note = ''
  play()
  if (o.result === 'juste') {
    const { explain, opens, type } = contradictionOf(c, a, b)!
    dialog('Ça ne colle pas', [
      h('p', {}, explain), h('p', { class: 'small' }, `Noté au carnet. ${TYPES[type]}.`),
      opens !== undefined && h('p', {}, `${speakerOf(card(opens))} change de version. Sa carte est sur le dessus de la pile.`),
    ], button('Continuer', close, { class: 'main' }))
  } else if (o.result === 'faux') {
    const wrong = s.tried.length - s.found.length
    dialog('Rien ne se contredit', [
      h('p', { class: 'bastiac' }, `Bastiac : ${s.over ? OVER_LINE : WRONG_LINES[(wrong - 1) % WRONG_LINES.length]}`),
      h('p', {}, `Tu perds ${cost} point${cost > 1 ? 's' : ''} de crédibilité. Il t'en reste ${s.credibility}.`),
    ], button('Continuer', close, { class: 'main' }))
  } else if (o.result === 'personne') {
    dialog('Tu le sais déjà', [h('p', {}, `${speakerOf(card(a))} a changé de version, c'est noté. Cela ne coûte rien. Reste à savoir si la nouvelle version tient.`)], button('Continuer', close, { class: 'main' }))
  } else {
    dialog('Déjà fait', [h('p', {}, 'Tu as déjà confronté ces deux cartes. Cela ne coûte rien.')], button('Continuer', close, { class: 'main' }))
  }
}

function archives(): void {
  dialog('Archives', s.archive.length === 0 ? [h('p', {}, 'Rien ici pour l\'instant.')] : [
    h('p', { class: 'small' }, 'Relire est gratuit. Reprendre une carte au tableau coûte 1 point.'),
    ...[...s.archive].reverse().map((id) => {
      const box = full(id)
      const row = h('div', { class: 'row' },
        hasMark(id) && !s.over && button('Observer', () => { look(id); play(); archives() }, { 'aria-label': `Observer : ${label(card(id))}` }),
        !s.over && button('Reprendre (−1)', () => { close(); takeBack(id) }, { 'aria-label': `Reprendre pour 1 point : ${label(card(id))}` }))
      box.append(row)
      return box
    }),
  ], button('Fermer', close))
}

function takeBack(id: string): void {
  const o = restore(s, id)
  if (o.result === 'plein') { picking = { why: 'reprise', card: id }; say('Tableau plein. Quelle carte part aux archives ?') }
  else { apply(o); say('Carte reprise. Tu perds 1 point.') }
  play()
}

const foundList = (keys: string[]): HTMLElement => h('ul', {}, ...keys.map((key) => {
  const [a, b] = key.split('|')
  const x = contradictionOf(c, a, b)!
  return h('li', {}, h('b', {}, TYPES[x.type]), h('br'), `${label(card(x.cards[0]))} ≠ ${label(card(x.cards[1]))}`, h('br'), x.explain)
}))

function notebook(): void {
  dialog('Carnet', [s.found.length === 0 ? h('p', {}, 'Aucune contradiction trouvée pour l\'instant.') : foundList(s.found)], button('Fermer', close))
}

// ---------- Accusation et fin ----------

const QUESTIONS = { qui: 'Qui ?', comment: 'Comment ?', pourquoi: 'Pourquoi ?' }
const LISTS = { qui: c.suspects, comment: c.methods, pourquoi: c.motives }

function accuse(): void {
  const form = h('form', { method: 'dialog', submit: (e) => {
    e.preventDefault()
    const data = new FormData(form)
    const answer = Object.fromEntries(AXES.map((axis) => [axis, String(data.get(axis))])) as unknown as Answer
    close()
    end(answer)
  } },
  ...AXES.map((axis) => h('fieldset', {}, h('legend', {}, QUESTIONS[axis]),
    ...LISTS[axis].map(({ id, name }) => h('label', {}, h('input', { type: 'radio', name: axis, value: id, required: true }), ' ', name)))),
  h('button', { type: 'submit', class: 'main' }, 'J\'accuse'))
  dialog('Ton accusation', [form], button('Pas encore', close))
}

function end(answer: Answer): void {
  const { verdict, proven, missed } = judge(c, s, answer)
  const party = parseCode(c, s.code)!
  const truth = truthOf(c, party)
  const nameOf = (axis: typeof AXES[number], id: string): string => LISTS[axis].find((x) => x.id === id)!.name
  const link = `${location.href.split('#')[0]}#partie=${s.code}`
  forget()
  say(VERDICT_TITLES[verdict])
  show(h('main', { class: 'page' },
    heading('h1', VERDICT_TITLES[verdict]),
    h('p', { class: 'bastiac' }, `Bastiac : ${VERDICT_LINES[verdict]}`),
    h('table', {},
      h('tr', {}, h('td', {}), h('th', { scope: 'col' }, 'Ta réponse'), h('th', { scope: 'col' }, 'La vérité'), h('th', { scope: 'col' }, 'Preuve')),
      ...AXES.map((axis) => h('tr', {}, h('th', { scope: 'row' }, QUESTIONS[axis]),
        h('td', {}, `${answer[axis] === truth[axis] ? '✓' : '✗'} ${nameOf(axis, answer[axis])}`),
        h('td', {}, nameOf(axis, truth[axis])), h('td', {}, proven.includes(axis) ? 'oui' : 'non')))),
    heading('h2', 'Ce qui s\'est passé'),
    h('p', {}, c.intrigues.find((i) => i.id === party.intrigue)!.story),
    h('p', {}, `Mentaient aussi, pour autre chose : ${party.liars.map((id) => nameOf('qui', id)).join(' et ')}.`),
    heading('h2', `Trouvé (${s.found.length})`),
    s.found.length > 0 ? foundList(s.found) : h('p', {}, 'Rien.'),
    heading('h2', `Manqué (${missed.length})`),
    missed.length > 0 ? foundList(missed.map((x) => x.cards.join('|'))) : h('p', {}, 'Rien. Beau travail.'),
    h('p', {}, `Crédibilité restante : ${s.credibility} sur ${CREDIBILITY}.`),
    h('div', { class: 'stack' },
      button('Nouvelle partie', () => begin(drawParty(c, Math.random)), { class: 'main' }),
      // Le chemin d'un fichier ouvert sur un téléphone ne dirait rien à quelqu'un d'autre.
      location.protocol.startsWith('http') && copyButton('Copier le lien de cette partie', () => link)),
    feedback(VERDICT_TITLES[verdict])))
  app.querySelector<HTMLElement>('h1')!.focus()
  scrollTo(0, 0)
}

function feedback(result: string): HTMLElement {
  const asked = ['Tu refais une partie ?', 'Combien de minutes ?', 'Qu\'est-ce qui t\'a paru injuste ?', 'Quel geste t\'a gêné ?']
  const fields = asked.map((question) => ({ question, field: h('textarea', { rows: '2' }) }))
  return h('section', {},
    heading('h2', 'Ton avis de testeur'),
    h('p', { class: 'small' }, 'Facultatif. Rien n\'est envoyé : copie tes réponses, puis colle-les où tu veux.'),
    ...fields.map(({ question, field }) => h('label', { class: 'ask' }, question, field)),
    h('div', { class: 'stack' }, copyButton('Copier mes réponses', () =>
      [`Bastiac, prototype. ${result}, crédibilité ${s.credibility}/${CREDIBILITY}`, ...fields.map(({ question, field }) => `${question} ${field.value.trim() || '(vide)'}`)].join('\n'))))
}

function copyButton(text: string, content: () => string): HTMLElement {
  const box = h('div', {})
  box.append(button(text, () => {
    void copy(content()).then((ok) => {
      box.querySelector('.copied')?.remove()
      // Copie refusée : on montre le texte, à sélectionner.
      box.append(ok ? h('p', { class: 'copied', role: 'status' }, 'Copié.') : h('textarea', { class: 'copied', readonly: true, rows: '4', 'aria-label': 'Texte à copier' }, content()))
    })
  }))
  return box
}

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

// ---------- Clavier ----------

const ARROWS: Record<string, Direction> = { ArrowRight: 'droite', ArrowLeft: 'gauche', ArrowUp: 'haut', ArrowDown: 'bas' }

addEventListener('keydown', (e) => {
  if (!app.querySelector('.play') || document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.key === 'Escape' && picking) return cancel()
  const d = ARROWS[e.key]
  if (!d || picking) return
  e.preventDefault()
  act(d)
})
addEventListener('hashchange', home)

home()
