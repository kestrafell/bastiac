// SPDX-License-Identifier: GPL-3.0-or-later
import { PROBLEMS, reportText, reportTitle, type Place, type Problem } from '../rules/report'
import type { Case } from '../rules/types'
import { h } from './dom'
import { contact } from './kestrafell/contact'

interface Tools {
  dialog: (title: string, body: (Node | false | undefined)[], ...buttons: HTMLButtonElement[]) => HTMLElement
  button: (text: string, act: () => void, props?: Record<string, string>) => HTMLButtonElement
  close: () => void
  copyButton: (text: string, content: () => string) => HTMLElement
}

/** Prépare un courriel, et montre tout ce qu'il contient. Rien ne part d'ici : c'est le joueur qui l'envoie. */
export function report({ dialog, button, close, copyButton }: Tools, at: Pick<Place, 'where' | 'card'>, c?: Case): void {
  const place: Place = { ...at, screen: `${innerWidth} × ${innerHeight}`, browser: navigator.userAgent }
  const field = h('textarea', { rows: '4', maxlength: '1000' })
  const preview = h('p', { class: 'message' })
  const mail = h('a', { class: 'button main', 'data-key': 'courriel' }, 'Ouvrir le courriel')
  const all = Object.entries(PROBLEMS) as [Problem, string][]
  let kind: Problem = 'texte'
  const text = (): string => reportText(kind, field.value, place, c)
  const draw = (): void => {
    preview.textContent = text()
    mail.setAttribute('href', `mailto:${contact()}?subject=${encodeURIComponent(reportTitle(kind, c))}&body=${encodeURIComponent(text().replaceAll('\n', '\r\n'))}`)
  }
  field.addEventListener('input', draw)
  draw()
  dialog('Rapporter un problème', [
    h('fieldset', {}, h('legend', {}, 'Qu\'est-ce qui ne va pas ?'),
      ...all.map(([id, name]) => h('label', {}, h('input', { type: 'radio', name: 'probleme', value: id, checked: id === kind, change: () => { kind = id; draw() } }), h('span', {}, name)))),
    h('label', { class: 'ask' }, 'Raconte en quelques mots (facultatif)', field),
    h('details', {}, h('summary', {}, 'Voir le message'), preview),
    h('p', { class: 'small' }, 'Le message part de ta messagerie : nous verrons donc ton adresse, pour pouvoir te répondre. Rien d\'autre n\'est envoyé.'),
    h('div', { class: 'stack' }, mail,
      h('p', { class: 'small' }, 'Pas de messagerie ici ? Copie le message et envoie-le à ', h('span', { class: 'address' }, contact()), '.'),
      copyButton('Copier le message', text)),
  ], button('Fermer', close))
}
