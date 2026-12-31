// SPDX-License-Identifier: GPL-3.0-or-later
import type { Entry } from './types'

/** Ce qui peut clocher. L'ordre va du plus courant au plus grave. La même liste est sur le site, dans etoiles/commun.php. */
export const PROBLEMS = {
  texte: 'Une faute, ou un texte pas clair',
  indice: 'Un indice faux ou injuste',
  ecran: 'Un défaut d\'affichage',
  blocage: 'Le jeu est bloqué',
  copie: 'Un contenu copié ailleurs',
  contenu: 'Un contenu inapproprié',
  autre: 'Autre chose',
} as const
export type Problem = keyof typeof PROBLEMS

/** Où l'on était, et sur quel écran. Jamais la solution, ni le code de la partie, qui la contient. */
export interface Place { where: string; card?: string; screen: string; browser: string }

/** Les mêmes choses que dans le message, une par une, pour l'envoi direct. */
export const reportFields = (kind: Problem, text: string, place: Place, c?: Pick<Entry, 'id' | 'version'>): Record<string, string> => ({
  genre: kind, affaire: c?.id ?? '', edition: c ? String(c.version) : '', ecran: place.where, carte: (place.card ?? '').slice(0, 120),
  taille: place.screen, navigateur: place.browser.slice(0, 400), texte: text.trim(),
})

export const reportTitle = (kind: Problem, c?: Pick<Entry, 'title'>): string => `Bastiac, problème : ${PROBLEMS[kind].toLowerCase()}${c ? ` (${c.title})` : ''}`

export const reportText = (kind: Problem, text: string, place: Place, c?: Pick<Entry, 'title' | 'version'>): string => [
  `Problème : ${PROBLEMS[kind]}`,
  c && `Affaire : ${c.title}, édition ${c.version}`,
  `Écran : ${place.where}`,
  place.card !== undefined && `Carte : ${place.card}`,
  `Appareil : ${place.screen}, ${place.browser}`,
  '',
  text.trim() || '(sans détail)',
].filter((x) => x !== false && x !== undefined).join('\n')
