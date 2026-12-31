// SPDX-License-Identifier: GPL-3.0-or-later
import { PROBLEMS, reportFields, reportText, reportTitle, type Place, type Problem } from '../rules/report'
import type { Case } from '../rules/types'
import { newToken, sendReport, SERVICE } from './ballot'
import { h } from './dom'
import { contact } from './kestrafell/contact'

interface Tools {
  dialog: (title: string, body: (Node | false | undefined)[], ...buttons: HTMLButtonElement[]) => HTMLElement
  button: (text: string, act: () => void, props?: Record<string, string>) => HTMLButtonElement
  close: () => void
  copyButton: (text: string, content: () => string) => HTMLElement
}

/** Un problème part droit vers le site s'il est ouvert, sinon par courriel. Tout ce qui part peut se lire avant, et rien ne part sans un bouton. */
export function report({ dialog, button, close, copyButton }: Tools, at: Pick<Place, 'where' | 'card'>, c?: Case): void {
  const direct = SERVICE !== ''
  const place: Place = { ...at, screen: `${innerWidth} × ${innerHeight}`, browser: navigator.userAgent }
  const field = h('textarea', { rows: '4', maxlength: '1000' })
  const preview = h('p', { class: 'message' })
  const said = h('p', { role: 'status' })
  const mail = h('a', { class: direct ? 'button' : 'button main', 'data-key': 'courriel' }, 'Ouvrir le courriel')
  const all = Object.entries(PROBLEMS) as [Problem, string][]
  let kind: Problem = 'texte'
  let token = newToken()
  const text = (): string => reportText(kind, field.value, place, c)
  const draw = (): void => {
    // Un message changé est un autre message.
    token = newToken()
    preview.textContent = text()
    mail.setAttribute('href', `mailto:${contact()}?subject=${encodeURIComponent(reportTitle(kind, c))}&body=${encodeURIComponent(text().replaceAll('\n', '\r\n'))}`)
  }
  const go = button('Envoyer', () => void (async () => {
    if (go.getAttribute('aria-disabled')) return
    if (kind === 'autre' && field.value.trim() === '') { said.textContent = 'Dis-nous en quelques mots ce qui ne va pas.'; field.focus(); return }
    go.setAttribute('aria-disabled', 'true')
    said.textContent = 'Envoi…'
    const refusal = await sendReport(token, reportFields(kind, field.value, place, c))
    go.removeAttribute('aria-disabled')
    if (refusal) { said.textContent = refusal; return }
    // La fenêtre a pu être fermée pendant l'envoi : on ne la rouvre pas.
    if (go.isConnected) dialog('Message envoyé', [h('p', {}, 'Merci ! Nous le lirons. Sans adresse, nous ne pourrons pas te répondre, mais il servira.')], button('Fermer', close, { class: 'main' }))
  })(), { class: 'main', 'data-key': 'envoyer' })
  field.addEventListener('input', draw)
  draw()
  const byMail = [
    h('p', { class: 'small' }, 'Le courriel part de ta messagerie : nous verrons donc ton adresse, pour pouvoir te répondre.'),
    h('div', { class: 'stack' }, mail,
      h('p', { class: 'small' }, 'Pas de messagerie ici ? Copie le message et envoie-le à ', h('span', { class: 'address' }, contact()), '.'),
      copyButton('Copier le message', text)),
  ]
  dialog('Rapporter un problème', [
    h('fieldset', {}, h('legend', {}, 'Qu\'est-ce qui ne va pas ?'),
      ...all.map(([id, name]) => h('label', {}, h('input', { type: 'radio', name: 'probleme', value: id, checked: id === kind, change: () => { kind = id; draw() } }), h('span', {}, name)))),
    h('label', { class: 'ask' }, 'Raconte en quelques mots (facultatif)', field),
    h('details', {}, h('summary', {}, 'Voir le message'), preview),
    ...direct ? [
      h('p', { class: 'small' }, 'Il part vers kestrafell.com sans ton nom ni ton adresse. N\'y écris rien de personnel.'), said, go,
      h('details', {}, h('summary', {}, 'Je veux une réponse, ou l\'envoi ne marche pas'), ...byMail),
    ] : byMail,
  ], button('Fermer', close))
}
