// SPDX-License-Identifier: GPL-3.0-or-later
import type { Verdict } from './verdict'

/** Le numéro de chaque affaire dans le compteur du studio, à partir de 1. On ajoute à la fin, on ne change jamais l'ordre : les anciens totaux en dépendent. La même liste est sur le site, dans `parties/commun.php`. */
export const COUNTED: readonly string[] = ['manoir', 'ecluse', 'levant', 'clarte', 'galette', 'faute', 'sept', 'danse', 'disque']

export type Play = 'debut' | 'reussi' | 'moitie' | 'rate'
/** À moitié : la bonne personne, mais une preuve ou une réponse manque. */
export const playOf = (verdict: Verdict): Play => verdict === 'resolue' ? 'reussi' : verdict === 'erreur' ? 'rate' : 'moitie'
