// SPDX-License-Identifier: GPL-3.0-or-later
import { h } from './dom'
import { followSwipe, type Direction } from './swipe'

/** Deux cartes sans lien avec l'enquête, pour essayer les deux gestes qui comptent. */
const CARDS = [
  { kind: 'dit', sign: '❝ Dit ou écrit', title: 'Déclaration, le facteur', text: '« Je n\'ai pas mis le nez dehors de la soirée. »' },
  { kind: 'constat', sign: '◉ Constaté', title: 'Les bottes du facteur', text: 'Elles sont devant sa porte. La neige fond encore sur les semelles.' },
]
const ASK = [
  'Le facteur ment peut-être. Glisse la carte vers la droite, pour la garder au tableau.',
  'Ce constat contredit le facteur. Glisse la carte vers le haut, pour la confronter.',
  'Maintenant, touche la carte du facteur au tableau.',
]
const AGAIN = ['Vers la droite, cette fois.', 'Vers le haut, cette fois.', ASK[2]]
const MOVES: [Direction, string, string][] = [['gauche', '←', 'Archiver'], ['bas', '↓', 'Plus tard'], ['haut', '↑', 'Confronter'], ['droite', '→', 'Épingler']]

/** Dessine l'essai, et rend la fonction qui reçoit les gestes du clavier. */
export function trial(show: (...children: Node[]) => void, done: () => void): (d: Direction) => void {
  let step = 0
  const live = document.getElementById('live')!

  const act = (d: Direction): void => {
    if (step > 1) return
    const good = d === (step === 0 ? 'droite' : 'haut')
    if (good) step++
    draw(good ? ASK[step] : AGAIN[step])
  }

  function draw(ask: string): void {
    live.textContent = ask
    if (step === 3) return finish()
    const { kind, sign, title, text } = CARDS[Math.min(step, 1)]
    const view = h('article', { class: `card ${kind}` },
      h('p', { class: 'kind' }, sign), h('h2', { tabindex: '-1' }, title), h('p', {}, text))
    if (step < 2) followSwipe(view, act)
    show(
      h('header', {}, h('span', {}, 'Essai'), h('button', { type: 'button', class: 'plain', click: done }, 'Passer l\'essai')),
      h('main', { class: 'play' },
        h('p', { class: 'rule' }, ask),
        view,
        h('div', { class: 'moves' }, ...MOVES.map(([d, arrow, name]) =>
          h('button', { type: 'button', 'data-key': d, disabled: step > 1, click: () => act(d) }, h('b', { 'aria-hidden': 'true' }, arrow), ' ', name))),
        h('section', { class: `board${step === 2 ? ' choosing' : ''}`, 'aria-label': 'Tableau' },
          step === 0 ? h('span', { class: 'slot' }, '·')
            : h('button', { type: 'button', class: 'slot dit', disabled: step < 2, click: () => { step = 3; draw('Contradiction trouvée') } }, h('small', {}, '❝'), ' ', CARDS[0].title))))
  }

  function finish(): void {
    show(h('main', { class: 'page' },
      h('h1', { tabindex: '-1' }, 'Contradiction trouvée'),
      h('p', {}, 'La neige fond encore : le facteur vient de rentrer. Il a menti.'),
      h('p', {}, 'Dans l\'enquête, une personne prise en défaut change de version. Vérifie aussi la nouvelle.'),
      h('p', {}, 'Les cartes vont par deux : l\'une affirme, l\'autre dément. Un papier ou un objet peut donc servir bien plus tard. Aux archives, tu peux tout relire, et reprendre une carte. La première reprise est gratuite, les suivantes coûtent 1 point.'),
      h('p', {}, 'Attention : confronter deux cartes qui ne se contredisent pas coûte 3 points.'),
      h('button', { type: 'button', class: 'main', click: done }, 'Continuer')))
    document.querySelector<HTMLElement>('#app h1')?.focus()
  }

  draw(ASK[0])
  return act
}
