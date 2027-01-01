// SPDX-License-Identifier: GPL-3.0-or-later
import './style.css'
import { CASES, MINIS, type Listed } from 'virtual:catalogue'
import { drawParty, headOf, parseCode, roleOf } from '../rules/party'
import { follow, freeLeads, LEAD, leadsLeft,
  archive, canAccuse, cardsOf, confront, contradictionOf, CREDIBILITY, finished, LATER, later, pin, PLACES, restore, restoreCost, start, unpin, poem, helped, dropped, replyTo,
  type Outcome, type Session,
} from '../rules/session'
import { accused, beliefs, type Belief } from '../rules/oracle'
import { otherTime } from '../rules/clash'
import type { Axis, Lead, Case, Look, Party, ShownCard } from '../rules/types'
import { axesOf, judge, truthOf, type Answer } from '../rules/verdict'
import { OVER_LINE, TIME_LINE } from './bastiac'
import { wordsOf } from './words'
import { h } from './dom'
import { about, link, logo } from './about'
import calm from './images/bastiac.webp'
import smiling from './images/bastiac-sourire.webp'
import { playOf } from '../rules/plays'
import { count } from './kestrafell/count'
import { remembers, edited, markEdition, outdated, started, markSeen, newCases, unread, lastOf, rememberLast, addSolved, forget, load, markTrial, onShelf, putOnShelf, readStars, save, solved, trialDone } from './save'
import { backup, restore as useCode, shareShelf } from './backup'
import { SERVICE } from './ballot'
import { share, type Share } from './share'
import { report } from './report'
import type { Noise } from './noises'
import { noise, soundOn, switchSound } from './sound'
import { ideaCount, library, vote } from './library'
import { followSwipe, type Direction } from './swipe'
import { keep, online } from './offline'
import { trial } from './trial'

const ALL = [...CASES, ...MINIS]
/** L'enquête ouverte, et ses portraits. */
let c: Case
let images: Record<string, string> = {}
const listed = (id: string): Listed => ALL.find((x) => x.id === id)!
/** Une enquête range ses images par nom : « couverture », puis l'identifiant de chaque suspect. */
const image = (name: string): string | undefined => name === 'couverture' ? listed(c.id).cover : images[name]
const app = document.getElementById('app')!
const live = document.getElementById('live')!

const KINDS = { dit: '❝ Dit ou écrit', sur: '❝ Vu ou entendu, toujours vrai', constat: '◉ Constaté', vers: '¶ Imprimé' }
const sort = (x: ShownCard): keyof typeof KINDS => x.pile === 'poeme' ? 'vers' : x.sure ? 'sur' : x.kind

let s: Session
/** Ce que le prochain toucher sur le tableau veut dire. */
let picking: { why: 'confronter' | 'place' | 'reprise'; card: string } | undefined
let note = ''
/** Pendant l'essai guidé, les flèches du clavier vont à lui. */
let trying: ((d: Direction) => void) | undefined

const say = (text: string): void => { note = text; live.textContent = text }
const card = (id: string): ShownCard => cardsOf(c, s).get(id)!
const speakerOf = (x: ShownCard): string | undefined => c.suspects.find((p) => p.id === x.speaker)?.name
/** Ce qu'il faut garder en tête sur cette personne : l'heure de sa montre, par exemple. */
const mark = (x: ShownCard, size: 'text' | 'short' = 'text'): HTMLElement | undefined => {
  const found = c.suspects.find((p) => p.id === x.speaker)?.mark
  return found === undefined || (found.own && x.sure) ? undefined : h('span', { class: 'mark' }, found[size])
}
const whoIs = (x: ShownCard): string => c.suspects.find((p) => p.id === x.speaker)!.who
const label = (x: ShownCard): string => x.speaker ? `${x.title}, ${speakerOf(x)}` : x.title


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

// Le nom est toujours écrit à côté : un lecteur d'écran n'a pas besoin de l'entendre deux fois.
const face = (src: string): HTMLElement => h('span', { class: 'face' }, h('img', { src, alt: '', draggable: 'false' }))
/** Elle ne sourit qu'à l'accueil et devant une affaire résolue : jamais en cours de partie, où ce serait un indice. */
const bastiac = (text: string, smile = false): HTMLElement =>
  h('div', { class: 'bastiac', 'data-face': smile ? 'sourire' : 'calme' }, face(smile ? image('bastiac-sourire') ?? smiling : image('bastiac') ?? calm), h('div', {}, h('p', { class: 'small' }, 'Bastiac'), h('p', {}, text)))

const heading = (tag: 'h1' | 'h2', text: string): HTMLElement => h(tag, { tabindex: '-1' }, text)

// ---------- Étagère et enquête ----------

const sentCode = (): string | undefined => /^#partie=(.*)$/.exec(location.hash)?.[1]

/** Un lien de partie mène droit à son enquête. */
function home(): void {
  const code = sentCode()
  if (code === undefined) return shelf()
  const from = ALL.find((x) => x.id === headOf(code)?.id)
  if (from) return void openCase(from)
  shelf()
  dialog('Ce lien est abîmé', [h('p', {}, 'Demande à la personne de te le renvoyer en entier. Tu peux aussi choisir une enquête et commencer une nouvelle partie.')], button('Fermer', close, { class: 'main' }))
}

function shelf(): void {
  document.querySelector('dialog')?.remove()
  trying = undefined
  picking = undefined
  const mine = onShelf(CASES)
  const fresh = unread(ALL).length
  const mini = nextMini()
  const news = fresh > 0 ? `${fresh} nouvelle${fresh > 1 ? 's' : ''}` : ''
  const rail = h('div', { class: 'shelf' }, ...mine.map(cover))
  const glow = h('div', { class: 'glow', 'aria-hidden': 'true' }, ...mine.map((x) => h('img', { src: x.cover, alt: '' })))
  const place = h('p', { class: 'small' })
  let at = -1

  /** La couverture du milieu donne ses couleurs à l'écran. */
  const settle = (): void => {
    const middle = rail.scrollLeft + rail.clientWidth / 2
    const far = [...rail.children].map((x) => Math.abs((x as HTMLElement).offsetLeft + (x as HTMLElement).offsetWidth / 2 - middle))
    const next = far.indexOf(Math.min(...far))
    if (next === at || next < 0) return
    at = next
    for (const list of [rail, glow]) [...list.children].forEach((x, i) => x.classList.toggle('now', i === at))
    place.textContent = `${at + 1} sur ${mine.length}`
    const { look } = mine[at]
    wear(look && { ...look, style: undefined })
  }
  const go = (to: number, behavior: ScrollBehavior): void => {
    const x = rail.children[to] as HTMLElement
    rail.scrollTo({ left: x.offsetLeft + x.offsetWidth / 2 - rail.clientWidth / 2, behavior })
  }
  /** Après la dernière, on revient à la première. */
  const turn = (by: number) => (): void => go((at + by + mine.length) % mine.length, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')
  rail.addEventListener('scroll', settle, { passive: true })

  wear()
  show(h('main', { class: 'page home' },
    h('div', { class: 'sign' }, heading('h1', 'Bastiac'),
      h('p', { class: 'small' }, mine.length > 0 ? 'Choisis une enquête' : 'Ton étagère est vide. À toi de la remplir.')),
    mine.length > 0 ? h('div', { class: 'stage' }, glow, rail)
      // Une place vide sur la planche mène au catalogue.
      : h('div', { class: 'stage' }, h('button', { type: 'button', class: 'vacant', 'data-key': 'catalogue', click: () => catalogue() },
        h('span', { class: 'plus', 'aria-hidden': 'true' }, '+'), h('b', {}, 'Choisir une enquête'), h('span', { class: 'small' }, `${CASES.length} t'attendent dans le catalogue${news && `, dont ${news}`}`))),
    mine.length === 0 && mini && miniButton(mini),
    mine.length > 1 && h('div', { class: 'turn' },
      button('←', turn(-1), { 'aria-label': 'Enquête précédente', 'data-key': 'avant' }), place,
      button('→', turn(1), { 'aria-label': 'Enquête suivante', 'data-key': 'apres' })),
    mine.length > 0 && button(`Catalogue (${CASES.length + MINIS.length} affaires${news && `, ${news}`})`, () => { wear(); catalogue() }, { 'data-key': 'catalogue' }),
    mine.length > 0 && mini && miniButton(mini),
    button(`${SERVICE === '' ? 'Idées de prochaines enquêtes' : 'Voter pour la prochaine enquête'} (${ideaCount()})`, () => { wear(); ideas() }, { 'data-key': 'idees' }),
    !remembers() && h('p', { class: 'alert' }, 'Ce navigateur ne garde rien : ton étagère et ta partie disparaîtront en fermant la page. Ouvre le jeu dans Safari, Chrome ou Firefox, hors navigation privée.'),
    h('p', { class: 'small free' }, `Gratuit et sans pub. Tu joues dans ton navigateur, sans rien installer.${SERVICE === '' ? '' : ' Aucune note, aucune idée ne part sans que tu touches « Envoyer ».'}`),
    h('div', { class: 'maker' }, logo(),
      button('À propos', () => dialog('À propos', about(), button('Fermer', close, { class: 'main' })), { 'data-key': 'apropos' }),
      button('Changer d\'appareil ou partager', transfer, { 'data-key': 'transfert' }),
      problem('L\'étagère'))))
  if (mine.length > 0) {
    // On retrouve la dernière enquête ouverte.
    go(Math.max(0, mine.findIndex((x) => x.id === c?.id)), 'instant')
    settle()
  }
}

/** Une seule petite affaire sur l'accueil, et seulement pour qui découvre le jeu. Une partie en cours y reste. Toutes sont au catalogue. */
const nextMini = (): Listed | undefined => MINIS.find(started)
  ?? (CASES.some((x) => solved(x).length > 0) ? undefined : MINIS.find((x) => solved(x).length === 0))

/** `listed` : au catalogue, le titre d'abord, pour les distinguer d'un coup d'œil. */
const miniButton = (x: Listed, listed = false): HTMLElement => {
  const kind = `Une petite affaire${x.mini!.level ? ` ${x.mini!.level}` : ''}, en ${x.mini!.minutes} minutes`
  const state = started(x) ? 'Partie en cours.' : solved(x).length > 0 ? 'Affaire résolue.' : ''
  return h('button', { type: 'button', class: 'taster', 'data-key': `mini-${x.id}`, click: () => openCase(x) },
    h('img', { src: x.cover, alt: '', width: '900', height: '1200' }),
    listed ? h('span', {}, h('b', {}, x.title), h('span', {}, x.summary), h('span', { class: 'small' }, `${x.mini!.minutes} minutes${x.mini!.level ? `, ${x.mini!.level}` : ', pour apprendre les gestes'}. ${state}`.trim()))
      : h('span', {}, h('b', {}, kind), h('span', { class: 'small' }, `${x.title}. ${state || (x.mini!.level ? `${x.summary}.` : 'Les gestes s\'apprennent en jouant.')}`)))
}

/** Des codes à copier d'un appareil et à coller sur un autre. Ni compte, ni envoi. */
function transfer(): void {
  const field = h('textarea', { rows: '3', autocomplete: 'off', spellcheck: 'false' })
  const said = h('p', { role: 'status' })
  dialog('Tes codes', [
    h('p', {}, h('b', {}, 'Pour toi. '), 'Ce code emporte tout sur ton ordinateur, ton téléphone ou ta tablette : étagère, solutions, parties en cours, notes et idées. Ne le donne pas : il permet de changer tes votes.'),
    copyButton('Copier mon code', () => backup(CASES, MINIS)),
    h('p', {}, h('b', {}, 'Pour quelqu\'un d\'autre. '), 'Celui-ci ne contient que les titres de ton étagère, avec tes étoiles.'),
    onShelf(CASES).length === 0 ? h('p', { class: 'small' }, 'Ton étagère est vide : ajoute une enquête pour pouvoir la partager.') : button('Partager mon étagère', () => offer({
      text: shareShelf(CASES), title: 'Mes enquêtes', covers: onShelf(CASES).map((x) => x.cover),
      lines: onShelf(CASES).map((x) => `${x.title} ${'★'.repeat(readStars(`enquete:${x.id}`))}`.trim()),
    })),
    h('label', { class: 'ask' }, 'Colle ici un code reçu', field), said,
  ],
  button('Utiliser ce code', () => {
    const got = useCode(CASES, field.value, MINIS)
    if (!got) { said.textContent = 'Ce code est abîmé ou incomplet. Copie-le en entier, puis réessaie.'; return }
    void keepShelf()
    shelf()
    dialog('C\'est fait', [h('p', {}, got === 'tout' ? 'Tes affaires sont là. Les parties, les solutions et les idées de cet appareil sont gardées.' : 'Les titres reçus sont sur ton étagère, avec les tiens.')], button('Continuer', close, { class: 'main' }))
  }, { class: 'main' }), button('Fermer', close))
}

const keepShelf = (): Promise<boolean> => keep(onShelf(CASES))
const hear = (x: Noise): void => { if (c.sound) noise(c.sound, x) }
/** Coupé au départ : on joue souvent là où il ne faut pas faire de bruit. */
const soundButton = (): HTMLButtonElement | undefined => {
  const { sound } = c
  if (!sound) return undefined
  const text = (on: boolean): string => on ? 'Couper le son' : 'Mettre le son'
  const toggle = button(text(soundOn()), () => {
    const on = switchSound(sound)
    toggle.replaceChildren(text(on), on ? h('span', { class: 'small hint' }, 'Rien entendu ? Monte le volume, et quitte le mode silencieux.') : '')
  }, { 'data-key': 'son' })
  return toggle
}
/** Hors d'une affaire, `from` manque. La carte est nommée, jamais recopiée. */
const problem = (where: string, from?: Case, x?: string): HTMLButtonElement =>
  button('Rapporter un problème', () => report({ dialog, button, close, copyButton }, { where, card: x }, from), { 'data-key': 'probleme' })
const offer = (what: Share): void => share({ dialog, button, close, copyButton }, what)

let opening = 0
/** Ce que l'édition ouverte a changé, le temps de cette visite. */
let news: string | undefined
async function openCase(x: Listed): Promise<void> {
  const turn = ++opening
  // Sur un réseau lent, on dit ce qui se passe, et on peut renoncer.
  let box: HTMLDialogElement | undefined
  const slow = setTimeout(() => {
    box = dialog('Un instant', [h('p', { role: 'status' }, `« ${x.title} » se télécharge.`)], button('Annuler', close))
    box.addEventListener('close', () => { if (turn === opening) { opening++; if (!app.querySelector('main')) toShelf() } })
  }, 600)
  let got
  try {
    got = await x.open()
    // Le fichier reçu doit être l'édition annoncée au catalogue.
    if (got.enquete.version !== x.version) throw new Error('autre édition')
  } catch {
    clearTimeout(slow)
    if (turn !== opening || box?.open === false) return
    if (!app.querySelector('main')) shelf()
    return void dialog('Pas de connexion', [h('p', {}, `« ${x.title} » n'est pas sur cet appareil. Connecte-toi à Internet, puis recharge la page. Les enquêtes de ton étagère se jouent ensuite sans connexion.`)],
      button('Recharger', () => location.reload(), { class: 'main' }), button('Fermer', close))
  }
  clearTimeout(slow)
  // Une autre enquête a été touchée entre-temps, ou « Annuler » vient de fermer la fenêtre.
  if (turn !== opening || box?.open === false) return
  // Ouverte depuis un lien reçu ou le catalogue, elle n'est plus nouvelle.
  newCases(ALL)
  markSeen([x])
  c = got.enquete
  images = got.images
  news = edited(x) ? x.news : undefined
  markEdition(x)
  casePage()
  enter()
}

function cover(x: Listed): HTMLElement {
  const count = solved(x).length
  const total = x.intrigues.length
  return h('button', { type: 'button', class: 'cover', 'data-key': `enquete-${x.id}`, click: () => openCase(x) },
    h('img', { src: x.cover, alt: x.title, width: '900', height: '1200', draggable: 'false' }),
    h('span', { class: 'under' },
      h('span', { class: 'where' }, x.summary),
      h('span', {}, count === 0 ? `${total} solutions possibles, une par partie` : `${count} solution${count > 1 ? 's' : ''} trouvée${count > 1 ? 's' : ''} sur ${total}`),
      h('span', { class: 'marks', 'aria-hidden': 'true' }, ...Array.from({ length: total }, (_, i) => h('i', { class: i < count ? 'on' : '' })))),
    started(x) ? h('span', { class: 'tag' }, 'Partie en cours') : edited(x) && h('span', { class: 'tag' }, 'Nouvelle édition'))
}

/** Met les couleurs de l'enquête ouverte. L'étagère garde celles du jeu. */
function wear(look?: Look): void {
  const root = document.documentElement
  root.dataset.style = look?.style ?? 'crayon'
  for (const name of ['paper', 'lead', 'soft', 'edge', 'white', 'accent'] as const) {
    if (look) root.style.setProperty(`--${name}`, look[name])
    else root.style.removeProperty(`--${name}`)
  }
  document.querySelector('meta[name="theme-color"]')!.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim())
}

/** Sur un nouvel écran, la lecture reprend au titre. */
function enter(): void {
  app.querySelector<HTMLElement>('h1, h2')?.focus()
  scrollTo(0, 0)
}

function toShelf(): void {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  opening++
  shelf()
  enter()
}

/** La dernière page du livre. */
const colophon = ({ colophon: { credits, making, date }, title, version }: Case): HTMLElement =>
  h('section', { class: 'colophon', 'data-key': 'colophon' },
    heading('h2', 'Colophon'),
    ...credits.map(({ role, names }) => h('p', {}, `${role} : `, ...names.flatMap((x, i) => [i > 0 && ', ', x.link === undefined ? x.name : link(x.link, x.name)]))),
    h('p', {}, making),
    h('p', {}, `« ${title} », édition ${version}, achevée en ${date}.`),
    h('p', {}, 'Licence GPL 3 ou ultérieure : tu peux copier, modifier et partager cette enquête.'))

function casePage(): void {
  wear(c.look)
  document.querySelector('dialog')?.remove()
  trying = undefined
  picking = undefined
  const code = sentCode()
  const sent = code === undefined ? undefined : parseCode(c, code)
  const saved = load(c)
  const words = wordsOf(c)
  show(
    h('main', { class: 'page' },
      h('div', { class: 'top' }, button('← Étagère', toShelf, { class: 'plain' })),
      h('div', { class: 'head' },
        h('img', { src: image('couverture'), alt: '', width: '900', height: '1200' }),
        h('div', {}, heading('h1', c.title), h('p', { class: 'small' }, c.mini ? `${c.suspects.length} ${words.people}, ${c.cards.filter((x) => x.pile === 1 || x.pile === 2).length} cartes, ${c.mini.minutes} minutes.` : `${c.suspects.length} ${words.people}, ${c.intrigues.length} solutions possibles. La vérité change d'une partie à l'autre.`))),
      code !== undefined && !sent && h('p', { class: 'alert', role: 'alert' }, 'Ce lien vient d\'une autre édition de cette enquête. Commence une nouvelle partie, puis renvoie ton lien.'),
      outdated(c) ? h('p', { class: 'alert' }, `Cette enquête a changé depuis ta dernière partie, qui ne peut plus continuer. Tes solutions trouvées sont gardées.${c.news ? ` Ce qui change : ${c.news}` : ''}`)
        : news !== undefined && h('p', { class: 'alert' }, `Nouvelle édition. Ce qui change : ${news}`),
      h('p', { class: 'intro' }, c.intro),
      bastiac(words.hello, true),
      heading('h2', 'Ton rôle'),
      h('p', {}, words.role),
      h('p', {}, words.rule),
      !coached() && h('p', { class: 'rule' }, `Bord en pointillé : une déclaration ou un écrit, cela peut être faux. Bord plein : un constat${c.cards.some((x) => x.sure) ? ' ou un témoignage' : ''}, c'est toujours vrai.${words.trust}`),
      c.advice !== undefined && h('p', { class: 'rule' }, c.advice),
      c.twist !== undefined && heading('h2', c.twist.title),
      c.twist !== undefined && h('p', {}, c.twist.text),
      h('div', { class: `stack${trialDone() ? ' start' : ''}` },
        sent && button('Jouer la partie reçue', () => ready(sent), { class: 'main' }),
        saved && button('Reprendre ma partie', () => { s = saved; note = ''; play(); enter() }, { class: 'main' }),
        button(saved || sent ? 'Commencer une nouvelle partie' : 'Commencer', () => ready(drawParty(c, Math.random, lastOf(c))), { class: saved || sent ? '' : 'main' })),
      c.sound && h('div', { class: 'stack' }, soundButton()),
      heading('h2', `Les ${words.people}`),
      h('div', { class: 'cast' }, ...c.suspects.map(({ id, name, who }) => h('div', { class: 'who' }, face(image(id)!), h('div', {}, h('p', { class: 'speaker' }, name), h('p', { class: 'small' }, who))))),
      // Une mini-affaire apprend ses gestes carte après carte.
      ...coached() ? [] : [heading('h2', 'Les gestes'),
      h('ul', {},
        h('li', {}, h('b', {}, '→ Droite'), ` : épingler la carte au tableau, pour la garder sous les yeux. Il a ${PLACES} places.`),
        h('li', {}, h('b', {}, '← Gauche'), ' : ranger la carte aux archives. Tu peux la relire, et la remettre au tableau. La première reprise de la partie est gratuite, les suivantes coûtent 1 point. Le geste marche aussi sur une carte épinglée.'),
        h('li', {}, h('b', {}, '↓ Bas'), ` : plus tard. La carte revient après toutes les autres. Tu peux le faire ${LATER} fois dans la partie.`),
        h('li', {}, h('b', {}, '↑ Haut'), ' : confronter la carte à une autre, déjà épinglée. Si elles ne se contredisent pas, tu perds 3 points.')),
      h('p', {}, `Tu as ${CREDIBILITY} points de crédibilité. À zéro, tu ne peux plus confronter : il faut ${words.verb}.`),
      button('Essayer les gestes', () => practise(casePage), { 'data-key': 'essai' }),
      !c.mini && rating()],
      colophon(c),
      h('div', { class: 'stack' }, problem('La présentation', c))))
}

const rating = (): HTMLElement => h('section', {},
  heading('h2', 'Ta note'),
  vote(`enquete:${c.id}`, c.title))

/** Cette affaire apprend les gestes carte après carte. */
const coached = (): boolean => c.mini !== undefined && Object.keys(c.mini.coach).length > 0
/** La toute première partie commence par l'essai. */
const ready = (p: Party): void => trialDone() || coached() ? begin(p) : practise(() => begin(p))

function practise(then: () => void): void {
  document.querySelector('dialog')?.remove()
  trying = trial(show, () => { trying = undefined; markTrial(); then(); enter() })
  enter()
}

function begin(p: Party): void {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  s = start(c, p, Math.random)
  rememberLast(c, p.intrigue)
  count(c.id, 'debut')
  // Une partie en cours doit se retrouver sur l'étagère.
  if (!c.mini) { putOnShelf(CASES, c, true); void keepShelf() }
  picking = undefined
  save(c, s)
  say('')
  play()
  app.querySelector<HTMLElement>('h2')?.focus()
  scrollTo(0, 0)
}

// ---------- Partie ----------


function apply(o: Outcome): void {
  s = o.state
  save(c, s)
}

function play(): void {
  const top = s.pile[0]
  const x = top === undefined ? undefined : card(top)
  const choosing = picking !== undefined
  const left = s.pile.length + s.second.length
  const leads = x || s.over ? [] : leadsLeft(c, s)
  const view = x && h('article', { class: `card ${sort(x)}`, 'data-card': x.id },
    h('div', { class: 'who' },
      x.kind === 'dit' && x.speaker !== undefined && face(image(x.speaker)!),
      h('div', {},
        h('p', { class: 'kind' }, KINDS[sort(x)]),
        heading('h2', x.title),
        x.speaker !== undefined && h('p', { class: 'speaker' }, speakerOf(x)!, ' ', mark(x)),
        x.speaker !== undefined && h('p', { class: 'small' }, whoIs(x)))),
    h('p', {}, x.text),
    x.detail !== undefined && h('p', { class: 'detail' }, x.detail))
  if (view && !choosing && !s.over) followSwipe(view, (d) => act(d))

  show(
    h('header', {},
      // La partie est enregistrée à chaque geste : on peut sortir sans rien demander.
      button('← Étagère', toShelf, { class: 'plain', title: c.title, 'data-key': 'etagere' }),
      h('span', { class: 'cred', role: 'img', 'aria-label': `Crédibilité : ${s.credibility} sur ${CREDIBILITY}` },
        // Dessinés, pas écrits : la largeur d'un caractère « ■ » change d'un appareil à l'autre.
        ...Array.from({ length: CREDIBILITY }, (_, i) => h('i', { class: i < s.credibility ? 'full' : '' })))),
    h('main', { class: `play${poem(c).length > 0 ? ' with-poem' : ''}${choosing ? ' picking' : ''}${c.oracle ? ' with-oracle' : ''}` },
      c.oracle && !choosing && h('p', { class: 'oracle' }, h('b', {}, c.oracle.name), ` accuse : ${machine()}`),
      !s.over && !choosing && x && c.mini?.coach[x.id] !== undefined && h('p', { class: 'rule' }, c.mini.coach[x.id]),
      s.over
        ? h('div', { class: 'card' }, heading('h2', 'Plus de crédibilité'), bastiac(OVER_LINE), h('p', {}, 'Relis ton carnet et tes cartes, puis ' + wordsOf(c).order + '.'), top !== undefined && full(top))
        : view ?? (leads.length > 0 ? leadList(leads) : h('div', { class: 'card' }, heading('h2', 'Tout est trié'), h('p', {}, `Pour confronter deux cartes du tableau, touche l'une des deux. Tu peux aussi en reprendre aux archives. Sinon, ${wordsOf(c).order}.`))),
      h('p', { class: 'note' }, note || (left > 0 ? `${left} carte${left > 1 ? 's' : ''} à trier${s.board.length === PLACES - 1 ? ', une place au tableau' : ''}` : '')),
      choosing
        ? h('div', { class: 'moves one' }, button('Annuler', cancel, { 'data-key': 'annuler' }))
        : leads.length === 0 && h('div', { class: 'moves' },
          move('gauche', '←', 'Archiver', !x || s.over),
          move('bas', '↓', `Plus tard (${s.later})`, later(s).result !== 'fait'),
          move('haut', '↑', 'Confronter', !x || s.over),
          move('droite', '→', 'Épingler', !x || s.over)),
      verses(),
      h('section', { class: `board${choosing ? ' choosing' : ''}`, 'aria-label': 'Tableau' },
        ...Array.from({ length: PLACES }, (_, i) => {
          const id = s.board[i]
          if (id === undefined) return h('span', { class: 'slot' }, '·')
          const y = card(id)
          const slot = h('button', { type: 'button', class: `slot ${sort(y)}`, 'data-key': `carte-${id}`, disabled: picking?.card === id, click: () => touch(id) },
            y.kind === 'dit' && y.speaker !== undefined && h('img', { class: 'photo', src: image(y.speaker), alt: '', draggable: 'false' }),
            h('small', {}, y.kind === 'dit' ? '❝' : '◉'), ' ', label(y), ' ', mark(y, 'short'))
          if (!choosing && !s.over) followSwipe(slot, (d) => { if (d === 'gauche') putAway(id) })
          return slot
        }))),
    h('footer', {},
      button(`Archives (${s.archive.length})`, () => archives(), { 'data-key': 'archives', disabled: choosing }),
      button(`Carnet (${s.found.length})`, () => notebook(), { 'data-key': 'carnet', disabled: choosing }),
      button(wordsOf(c).open, accuse, { 'data-key': 'accuser', disabled: choosing, class: s.over || (!x && leads.length === 0) ? 'main' : canAccuse(s) ? '' : 'wait' })))
  if (view) view.classList.toggle('tall', document.documentElement.scrollHeight > innerHeight + 8)
}

/** Le nom que donne la machine en ce moment, toujours aussi sûre d'elle. */
const machine = (): string => `${c.suspects.find((x) => x.id === accused(c, s).suspect)!.name}, ${c.oracle!.sure} %`
const TRUST: Record<Belief, string> = {
  croit: 'Elle croit sa déclaration.', fausse: 'Sa déclaration est fausse. Nouvelle version à lire.',
  verifie: 'Elle croit sa nouvelle version, sûre à 94 %.', trompee: 'Sa nouvelle version est fausse aussi.',
}
/** À qui la machine fait confiance, et pourquoi. Le joueur l'a déjà lu ou trouvé. */
function trust(): Node[] {
  const all = beliefs(c, s)
  return [heading('h2', `Ce que croit ${c.oracle!.name}`), h('div', { class: 'cast' }, ...c.suspects.map(({ id, name }) =>
    h('div', { class: 'who' }, face(image(id)!), h('div', {}, h('p', { class: 'speaker' }, name), h('p', { class: 'small' }, TRUST[all[id]].replace('94', String(c.oracle!.sure)))))))]
}

/** Le poème, sous les yeux toute la partie. Ses vers deviennent des boutons quand on cherche quoi confronter. */
function verses(): HTMLElement | false {
  const list = poem(c)
  if (list.length === 0) return false
  if (picking?.why !== 'confronter') return h('section', { class: 'poem', 'aria-label': 'Le poème' }, ...list.map((id) => h('p', {}, card(id).text)))
  return h('section', { class: 'poem choosing', 'aria-label': 'Le poème' }, ...list.map((id) => button(card(id).text, () => touch(id), { 'data-key': `carte-${id}` })))
}

/** Où aller maintenant : quelqu'un, ou un lieu. */
function leadList(leads: Lead[]): HTMLElement {
  const free = freeLeads(c, s)
  return h('div', { class: 'card leads' },
    heading('h2', 'Quelle piste suivre ?'),
    s.leads!.length === 0 && h('p', { class: 'small' }, `Le juge arrive à midi : tu as le temps d'en suivre ${free}. Ensuite, chacune coûtera 1 point. Tu peux accuser sans tout voir.`),
    s.leads!.length > 0 && h('p', { class: 'small' }, free > 0 ? `Encore ${free} avant midi. Ensuite, chaque piste coûtera 1 point.` : s.credibility > LEAD ? 'Midi est passé : chaque piste coûte 1 point. Tu peux aussi accuser.' : 'Il ne te reste qu\'un point. Confronte ce que tu as, ou accuse.'),
    h('div', {}, ...leads.map((x) => h('button', { type: 'button', 'data-key': `piste-${x.id}`, disabled: picking !== undefined || follow(c, s, x.id).result !== 'fait', click: () => pursue(x) },
      x.suspect !== undefined && face(image(x.suspect)!),
      h('span', {}, h('b', {}, x.title), x.text !== undefined && h('small', {}, x.text), free === 0 && h('small', {}, '−1 point'))))))
}

function pursue(x: Lead): void {
  apply(follow(c, s, x.id))
  say(`Piste suivie : ${x.title}. ${s.pile.length > 1 ? `${s.pile.length} cartes` : 'Une carte'} à trier.`)
  play()
  app.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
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
  // Une nouvelle version lue rassure la machine : elle revient à un autre nom, et le dit.
  const named = c.oracle && accused(c, s).suspect
  const told = (): string => c.oracle && accused(c, s).suspect !== named ? `Nouvelle version vérifiée : ${c.oracle.name} change d'avis.` : ''
  if (d === 'gauche') { apply(archive(s)); hear('glisse'); say(told()) }
  if (d === 'bas') {
    const before = card(id)
    const o = later(s)
    apply(o)
    if (o.result === 'fait') hear('glisse')
    say(o.result === 'fait' ? `Plus tard : ${label(before)}.` : s.later === 0 ? `Tu as déjà remis ${LATER} cartes à plus tard.` : 'C\'est la dernière carte à trier.')
  }
  if (d === 'haut') chooseFor(id)
  if (d === 'droite') {
    const o = pin(s)
    if (o.result === 'plein') { picking = { why: 'place', card: id }; say(`Tableau plein. Quelle carte archiver ?${s.restored ? ' La reprendre coûterait 1 point.' : ''}`) }
    else { apply(o); hear('epingle'); say(told()) }
  }
  play()
}

function chooseFor(id: string): void {
  const verse = poem(c).length > 0
  if (s.board.every((x) => x === id) && !verse) return say('Épingle d\'abord une carte : tu pourras ensuite lui confronter les autres.')
  picking = { why: 'confronter', card: id }
  say(verse ? `${label(card(id))} : confronter à quel vers, ou à quelle carte ?` : 'Confronter à quelle carte du tableau ?')
}

function putAway(id: string): void {
  const put = label(card(id))
  apply(unpin(s, id))
  hear('glisse')
  say(`Aux archives : ${put}.`)
  play()
}

/** Une carte du tableau a été touchée. */
function touch(id: string): void {
  if (!picking) return read(id)
  const { why, card: source } = picking
  if (why === 'confronter') return oppose(source, id)
  picking = undefined
  const back = backLine()
  apply(why === 'place' ? pin(s, id) : restore(s, source, id))
  hear('epingle')
  say(why === 'place' ? '' : back)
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
  const box = h('dialog', { 'aria-label': title, 'data-title': title }, heading('h2', title), ...body, h('div', { class: 'stack' }, ...buttons))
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
  return h('div', { class: `mini ${sort(x)}`, 'data-card': id },
    h('p', { class: 'kind' }, KINDS[sort(x)]), h('p', {}, h('b', {}, label(x)), ' ', mark(x)), h('p', {}, x.text),
    x.detail !== undefined && h('p', { class: 'detail' }, x.detail))
}

function read(id: string): void {
  dialog('Carte épinglée', [full(id)],
    ...(s.over ? [] : [button(poem(c).length > 0 ? 'Confronter à un vers ou à une autre carte' : 'Confronter à une autre carte épinglée', () => { close(); chooseFor(id); play() }), button('Archiver', () => { close(); putAway(id) })]),
    button('Fermer', close))
}

/** Les deux cartes côte à côte, avant de risquer sa crédibilité. */
function oppose(a: string, b: string): void {
  dialog('Ces deux cartes se contredisent ?', [full(a), full(b)],
    button('Confronter', () => settle(a, b), { class: 'main' }),
    button('Annuler', () => { close(); cancel() }))
    .addEventListener('cancel', cancel)
}

function settle(a: string, b: string): void {
  const before = c.oracle && accused(c, s).suspect
  const o = confront(c, s, a, b)
  const cost = s.credibility - o.state.credibility
  apply(o)
  picking = undefined
  note = ''
  play()
  if (o.result === 'juste') hear('trouve')
  if (o.result === 'faux') hear('rate')
  if (o.result === 'juste') {
    const { explain, opens, clears, type } = contradictionOf(c, a, b)!
    dialog('Contradiction trouvée', [
      h('p', {}, explain), h('p', { class: 'small' }, `${wordsOf(c).type(type)}. Noté au carnet. ${helped(c) ? 'Les cartes qui ne servent plus vont aux archives.' : opens !== undefined ? 'L\'ancienne déclaration va aux archives.' : 'Range-les quand elles ne te servent plus.'}`),
      opens !== undefined && h('p', {}, `${speakerOf(card(opens))} change de version. Sa nouvelle déclaration est sur le dessus de la pile.`),
      c.oracle && accused(c, s).suspect !== before && h('p', { class: 'oracle' }, h('b', {}, c.oracle.name), ` change d'avis. Elle accuse : ${machine()}`),
      clears !== undefined && h('p', {}, `${lists().qui.find((x) => x.id === clears)!.name} n'a plus d'autre version à donner.`),
    ], button('Continuer', close, { class: 'main' }))
  } else if (o.result === 'faux') {
    const wrong = s.tried.length - s.found.length
    dialog('Rien ne se contredit', [
      bastiac(s.over ? OVER_LINE : otherTime(card(a), card(b)) ? TIME_LINE : replyTo(c, a, b)?.text ?? wordsOf(c).wrong[(wrong - 1) % wordsOf(c).wrong.length]),
      h('p', {}, `Tu perds ${cost} point${cost > 1 ? 's' : ''} de crédibilité. Il t'en reste ${s.credibility}.`),
    ], button('Continuer', close, { class: 'main' }))
  } else if (o.result === 'presque') {
    dialog('Pas tout à fait', [bastiac(replyTo(c, a, b)!.text), h('p', {}, 'Cela ne coûte rien.')], button('Continuer', close, { class: 'main' }))
  } else if (o.result === 'personne') {
    const changed = [a, b].some((id) => card(id).pile === 'aveu')
    dialog(changed ? 'Tu le sais déjà' : 'La même personne', [h('p', {}, changed
      ? `${speakerOf(card(a))} a changé de version, c'est noté. Cela ne coûte rien. Reste à savoir si la nouvelle version tient.`
      : `Ces deux cartes viennent de ${speakerOf(card(a))}. Cela ne coûte rien. Cherche plutôt ce que disent les autres, et ce que tu constates.`)], button('Continuer', close, { class: 'main' }))
  } else {
    dialog('Déjà fait', [h('p', {}, 'Tu as déjà confronté ces deux cartes. Recommencer ne coûte rien.')], button('Continuer', close, { class: 'main' }))
  }
}

function archives(): void {
  dialog('Archives', s.archive.length === 0 ? [h('p', {}, 'Rien ici pour l\'instant.')] : [
    h('p', { class: 'small' }, s.restored ? 'Relire est gratuit. Reprendre une carte au tableau coûte 1 point.' : 'Relire est gratuit. La première carte reprise au tableau l\'est aussi. Les suivantes coûteront 1 point.'),
    ...[...s.archive].reverse().map((id) => {
      const box = full(id)
      const row = h('div', { class: 'row' },
        (helped(c) ? finished : dropped)(c, s, id) ? h('p', { class: 'small' }, helped(c) ? 'Tout ce qu\'elle contredit est trouvé.' : 'Déclaration abandonnée.')
          : !s.over && button(s.restored ? 'Reprendre (−1)' : 'Reprendre (gratuit)', () => { close(); takeBack(id) }, { 'aria-label': `Reprendre ${s.restored ? 'pour 1 point' : 'gratuitement'} : ${label(card(id))}` }))
      box.append(row)
      return box
    }),
  ], button('Fermer', close))
}

/** Ce que coûte la reprise qui vient. */
const backLine = (): string => restoreCost(s) > 0 ? 'Carte reprise. Tu perds 1 point.' : 'Carte reprise. C\'était la reprise gratuite.'

function takeBack(id: string): void {
  const back = backLine()
  const o = restore(s, id)
  if (o.result === 'plein') { picking = { why: 'reprise', card: id }; say('Tableau plein. Quelle carte part aux archives ?') }
  else { apply(o); say(back) }
  play()
}

/** Pendant une grande enquête, le carnet dit ce qui prouve la méthode et le mobile. Pour « Qui ? », ce serait désigner quelqu'un. */
const tells = (axis: Axis): boolean => !c.mini && axis !== 'qui'

/** `over` : l'affaire est finie, on peut dire quelle paire prouve quelle réponse. */
const foundList = (keys: string[], over = false): HTMLElement => h('ul', {}, ...keys.map((key) => {
  const [a, b] = key.split('|')
  const x = contradictionOf(c, a, b)!
  return h('li', {}, h('b', {}, wordsOf(c).type(x.type)), h('br'), x.cards.map((id) => card(id).pile === 'poeme' ? `« ${card(id).text} »` : label(card(id))).join(' ≠ '), h('br'), x.explain,
    x.proves !== undefined && (over || tells(x.proves)) && h('span', { class: 'small proves' }, `Une preuve pour « ${question(x.proves)} »`))
}))

const whoLine = (): string => `La preuve pour « ${question('qui')} », le jeu ne la montre qu'à la fin : à toi de la reconnaître.`

function notebook(): void {
  const sound = soundButton()
  dialog('Carnet', [s.found.length === 0 ? h('p', {}, 'Aucune contradiction trouvée pour l\'instant.') : foundList(s.found), !c.mini && s.found.length > 0 && h('p', { class: 'small' }, whoLine()), ...c.oracle ? trust() : []],
    ...sound ? [sound] : [], problem('Pendant la partie', c, s.pile[0] === undefined ? undefined : label(card(s.pile[0]))), button('Fermer', close))
}

// ---------- Accusation et fin ----------

const question = (axis: Axis): string => wordsOf(c).question(axis)
const lists = () => ({ qui: c.suspects, comment: c.methods, pourquoi: c.motives })

function accuse(): void {
  if (!canAccuse(s)) {
    const n = s.pile.length
    return void dialog('C\'est trop tôt', [h('p', {}, `Trie encore ${n} carte${n > 1 ? 's' : ''}, et tu pourras ${wordsOf(c).verb}. Si quelqu'un change de version, une carte s'y ajoutera.`)], button('Continuer', close, { class: 'main' }))
  }
  const left = s.pile.length + s.second.length
  const proven = s.found.flatMap((key) => { const [a, b] = key.split('|'); return contradictionOf(c, a, b)?.proves ?? [] })
  const form = h('form', { method: 'dialog', submit: (e) => {
    e.preventDefault()
    const data = new FormData(form)
    const answer = Object.fromEntries(axesOf(c).map((axis) => [axis, String(data.get(axis))])) as unknown as Answer
    close()
    end(answer)
  } },
  ...axesOf(c).map((axis) => h('fieldset', {}, h('legend', {}, question(axis)),
    // Dans une affaire à menteurs, le dire désignerait la personne qu'on vient de confondre.
    c.mini && (helped(c) || wordsOf(c).calm) && h('p', { class: 'small' }, proven.includes(axis) ? 'Tu as une preuve dans ton carnet.' : 'Pas encore de preuve dans ton carnet. Sans elle, ce ne sera qu\'une intuition.'),
    ...lists()[axis].map(({ id, name }) => h('label', {}, h('input', { type: 'radio', name: axis, value: id, required: true }), axis === 'qui' && face(image(id)!), h('span', {}, name, axis === 'qui' && h('span', { class: 'small job' }, c.suspects.find((x) => x.id === id)!.who)))))),
  h('button', { type: 'submit', class: 'main' }, wordsOf(c).submit))
  dialog(wordsOf(c).heading, [
    h('p', { class: 'small' }, `Pour que l'affaire soit résolue, il faut une preuve à chaque réponse. ${c.mini ? 'Ce sont des contradictions de ton carnet, mais toutes ne prouvent pas une réponse.' : `Ton carnet marque celles des autres questions. ${whoLine()}`}${left > 0 ? ` Il te reste ${left} carte${left > 1 ? 's' : ''} à trier.` : ''}`),
    form], button('Pas encore', close))
}

function end(answer: Answer): void {
  const { verdict, proven, missed } = judge(c, s, answer)
  const away = new Set(leadsLeft(c, s).flatMap((x) => x.cards))
  const unseen = missed.filter((x) => x.cards.some((id) => away.has(id)))
  const overlooked = missed.filter((x) => !unseen.includes(x))
  const party = parseCode(c, s.code)!
  const truth = truthOf(c, party)
  const axes = axesOf(c)
  const nameOf = (axis: typeof axes[number], id: string): string => lists()[axis].find((x) => x.id === id)!.name
  const link = `${location.href.split('#')[0]}#partie=${s.code}`
  forget(c)
  count(c.id, playOf(verdict))
  if (axes.every((axis) => answer[axis] === truth[axis])) addSolved(c, party.intrigue)
  // Les gestes sont appris : inutile de les refaire essayer.
  if (c.mini) markTrial()
  const title = wordsOf(c).title(verdict)
  say(title)
  // Le même bruit pour tout le monde, bonne ou mauvaise réponse.
  hear('fin')
  show(h('main', { class: 'page' },
    heading('h1', title),
    bastiac(wordsOf(c).ending(verdict), verdict === 'resolue'),
    h('table', {},
      h('tr', {}, h('td', {}), h('th', { scope: 'col' }, 'Ta réponse'), h('th', { scope: 'col' }, 'La vérité'), h('th', { scope: 'col' }, 'Preuve')),
      ...axes.map((axis) => h('tr', {}, h('th', { scope: 'row' }, question(axis)),
        h('td', {}, `${answer[axis] === truth[axis] ? '✓' : '✗'} ${nameOf(axis, answer[axis])}`),
        h('td', {}, nameOf(axis, truth[axis])), h('td', {}, proven.includes(axis) ? 'oui' : 'non')))),
    heading('h2', 'Ce qui s\'est passé'),
    h('p', {}, c.intrigues.find((i) => i.id === party.intrigue)!.story),
    c.oracle && h('p', {}, `${c.oracle.name} avait d'abord accusé ${c.suspects[party.draw! % c.suspects.length].name}, sûre à ${c.oracle.sure} %. ${c.suspects[party.draw! % c.suspects.length].id === truth.qui ? 'C\'était vrai. Par hasard.' : 'C\'était faux.'} ${c.oracle.epilogue}`),
    ...liarsEnd(party),
    wordsOf(c).epilogue !== undefined && h('p', {}, wordsOf(c).epilogue),
    // Tout de suite après l'histoire : plus bas, peu de gens iraient.
    !c.mini && rating(),
    h('div', { class: 'stack' },
      button('Partager mon résultat', () => offer({
        // Le résultat, jamais la solution. Le chemin d'un fichier ouvert sur un téléphone ne dirait rien à quelqu'un d'autre.
        text: `Bastiac, « ${c.title} » : ${title.toLowerCase()}, crédibilité ${s.credibility} sur ${CREDIBILITY}.${location.protocol.startsWith('http') ? ` À toi de juger la même affaire : ${link}` : ''}`,
        title: c.title, covers: [image('couverture')!], lines: [title, `Crédibilité : ${s.credibility} sur ${CREDIBILITY}`],
      }), { 'data-key': 'partager' })),
    heading('h2', `Contradictions trouvées (${s.found.length})`),
    s.found.length > 0 ? foundList(s.found, true) : h('p', {}, 'Aucune.'),
    heading('h2', `Contradictions manquées (${overlooked.length})`),
    overlooked.length > 0 ? foundList(overlooked.map((x) => x.cards.join('|')), true) : h('p', {}, unseen.length > 0 ? 'Aucune parmi les cartes que tu as vues.' : 'Aucune. Beau travail.'),
    unseen.length > 0 && heading('h2', `Restées dans les pistes non suivies (${unseen.length})`),
    unseen.length > 0 && foundList(unseen.map((x) => x.cards.join('|')), true),
    h('p', {}, `Crédibilité restante : ${s.credibility} sur ${CREDIBILITY}.`),
    h('div', { class: 'stack' },
      ...MINIS.filter((x) => c.mini && x.id !== c.id && solved(x).length === 0).slice(0, 1).map((x) => button(`Jouer « ${x.title} »`, () => openCase(x))),
      ...c.mini ? [button('Jouer une grande enquête', () => { wear(); catalogue(); enter() }, { class: 'main' }), button('Rejouer', () => begin(drawParty(c, Math.random, lastOf(c))))]
        : [button('Nouvelle partie', () => begin(drawParty(c, Math.random, lastOf(c))), { class: 'main' })],
      button('Étagère', toShelf)),
    feedback(title)))
  app.querySelector<HTMLElement>('h1')!.focus()
  scrollTo(0, 0)
}

/** Ce que cachaient les menteurs innocents, si l'enquête le raconte. */
function liarsEnd(party: Party): HTMLElement[] {
  const liars = c.suspects.filter(({ id }) => party.liars.includes(id))
  if (liars.length === 0) return []
  if (liars.some(({ secret }) => secret === undefined)) return [h('p', {}, `${liars.map(({ name }) => name).join(' et ')} mentaient aussi, mais n'ont tué personne.`)]
  return [heading('h2', wordsOf(c).liar), ...liars.map(({ id, secret, again }) => h('p', {}, secret, again !== undefined && roleOf(c, party, id) === 'double' && ` ${again}`))]
}

function feedback(result: string): HTMLElement {
  const asked = ['As-tu envie de refaire une partie ?', 'Combien de minutes a duré ta partie ?', 'Qu\'est-ce qui t\'a paru injuste ?', 'Quel geste t\'a gêné ?']
  const fields = asked.map((question) => ({ question, field: h('textarea', { rows: '2' }) }))
  return h('section', {},
    heading('h2', 'Ton avis'),
    h('p', { class: 'small' }, 'Facultatif. Rien n\'est envoyé : copie tes réponses, puis colle-les où tu veux.'),
    ...fields.map(({ question, field }) => h('label', { class: 'ask' }, question, field)),
    h('div', { class: 'stack' }, copyButton('Copier mes réponses', () =>
      [`Bastiac, ${c.title}. ${result}, crédibilité ${s.credibility}/${CREDIBILITY}`, `Étoiles : ${readStars(`enquete:${c.id}`) || 'pas de note'}`, ...fields.map(({ question, field }) => `${question} ${field.value.trim() || '(vide)'}`)].join('\n')),
      problem('La fin', c)))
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
  if (trying) trying(d)
  else act(d)
})
const { catalogue, ideas } = library({ cases: CASES, minis: MINIS, miniButton, show, enter, toShelf, openCase, keepShelf, online, button, heading, dialog, close, copyButton, say, offer })
addEventListener('hashchange', home)
// Sans connexion, une couverture jamais vue laisse sa place vide, plutôt qu'une image cassée.
addEventListener('error', (e) => { if (e.target instanceof HTMLImageElement) e.target.classList.add('missing') }, true)

home()
// Après un nouvel arrivage, les enquêtes de l'étagère se mettent à jour toutes seules.
void keepShelf()
