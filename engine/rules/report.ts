// SPDX-License-Identifier: GPL-3.0-or-later
import type { Entry } from './types'

/** Ce qui peut clocher. L'ordre va du plus courant au plus grave. */
export const PROBLEMS = {
  texte: 'Une faute, ou un texte pas clair',
  indice: 'Un indice faux ou injuste',
  ecran: 'Un défaut d\'affichage',
  blocage: 'Le jeu est bloqué',
  contenu: 'Un contenu copié ou déplacé',
  autre: 'Autre chose',
} as const
export type Problem = keyof typeof PROBLEMS

/** Où l'on était, et sur quel écran. Jamais la solution, ni le code de la partie, qui la contient. */
export interface Place { where: string; card?: string; screen: string; browser: string }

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
