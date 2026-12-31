// SPDX-License-Identifier: GPL-3.0-or-later
import { COUNTED, type Play } from '../../rules/plays'

/** Le site du studio compte les parties, comme pour ses autres jeux. Ailleurs, dans le fichier unique, ou si le navigateur demande à ne pas être suivi, rien ne part. */
export const counting = import.meta.env.MODE !== 'fichier' && location.protocol === 'https:' && /^((www\.)?kestrafell\.com|kestrafell\.github\.io)$/.test(location.hostname)
  && !(navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl && navigator.doNotTrack !== '1'

/** L'affaire et l'issue, rien d'autre. Sans réseau, tant pis. */
export function count(id: string, play: Play): void {
  const n = COUNTED.indexOf(id) + 1
  if (!counting || n === 0) return
  fetch('https://kestrafell.com/parties/plus.php', {
    method: 'POST', body: new URLSearchParams({ j: 'bastiac', q: play, m: String(n) }), credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
  }).catch(() => { /* Une partie de moins au compteur. */ })
}
