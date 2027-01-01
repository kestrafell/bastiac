// SPDX-License-Identifier: GPL-3.0-or-later
import { SERVICE } from './ballot'
import { h } from './dom'
import { counting } from './kestrafell/count'
import logotype from './kestrafell/logotype.svg'

export const logo = (): HTMLElement => h('div', { class: 'logo' },
  h('img', { src: logotype, width: '525', height: '121', alt: 'Kestrafell, jeux libres, open games', draggable: 'false' }))

export const link = (href: string, text: string): HTMLElement => h('a', { href, target: '_blank', rel: 'noopener' }, text)

const COUNTS = 'Kestrafell compte les parties : quelle affaire, et si elle est commencée, réussie, à moitié ou ratée. Ce sont des totaux par jour, sans rien sur toi.'

/** Ce qu'est le jeu, et qui le fait. */
export const about = (): HTMLElement[] => [
  logo(),
  h('p', {}, 'Bastiac est une série d\'enquêtes. Tu tries des cartes, tu confrontes celles qui se contredisent, puis tu dis ce qui s\'est passé. L\'histoire et les personnages sont inventés.'),
  h('p', {}, SERVICE === ''
    ? 'Tout est gratuit, sans publicité ni achat. Le jeu tourne dans ton navigateur, sans rien installer. ' + (counting
      ? `Ta partie et tes solutions trouvées restent dans ce navigateur. ${COUNTS}`
      : 'Rien n\'est envoyé : ta partie et tes solutions trouvées restent dans ce navigateur.')
    : 'Tout est gratuit, sans publicité ni achat. Le jeu tourne dans ton navigateur, sans rien installer. Ta partie et tes solutions trouvées restent dans ce navigateur. Le jeu ne va en ligne, sur kestrafell.com, dans quelques cas : ' + (counting ? 'pour compter les parties, ' : '') + 'pour lire les étoiles et les idées quand tu ouvres le catalogue ou les idées, et quand tu touches un bouton pour envoyer une note, une idée ou un problème. En lecture, il n\'envoie rien sur toi. Ta note part avec les raisons que tu as cochées et un numéro tiré au sort, sans ton nom. Ton idée part avec le nom à citer, si tu en donnes un. Un problème part avec l\'affaire, la carte, la taille de ton écran et le nom de ton navigateur. Pour freiner les abus, le site compte les envois du jour par adresse internet, sous une forme brouillée, effacée au premier envoi du lendemain.' + (counting ? ` ${COUNTS}` : '')),
  h('p', {}, 'C\'est un jeu libre, sans garantie : tu peux le copier, le modifier et le partager, dessins et textes compris. Seuls le nom et le logo Kestrafell n\'en font pas partie. Le ', link('https://github.com/kestrafell/bastiac', 'code source'), ' est public. Il contient les solutions.'),
  h('p', {}, 'Licence : ', link('https://www.gnu.org/licenses/gpl-3.0.html', 'GPL 3 ou ultérieure'), h('br'),
    'Polices Gloock, Atkinson Hyperlegible, Playfair Display, Libre Baskerville, Limelight, Jost, Caprasimo, Playwrite France, EB Garamond, JetBrains Mono, Patrick Hand, Grand Hotel et Righteous : ', link('https://openfontlicense.org/', 'OFL 1.1')),
  h('p', {}, 'Nous écrire, voir les autres jeux : ', link('https://kestrafell.com/', 'kestrafell.com')),
  h('p', { class: 'small' }, '© 2026 Kestrafell. Conçu avec l\'aide de Claude.'),
]
