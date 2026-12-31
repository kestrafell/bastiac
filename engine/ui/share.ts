// SPDX-License-Identifier: GPL-3.0-or-later
import { h } from './dom'

/** Ce qu'on partage : un message, et une image qui se comprend sans lui. */
export interface Share { text: string; title: string; covers: string[]; lines: string[] }

/** Où trouver le jeu : l'adresse où il est ouvert. Le fichier unique n'en a pas, il donne le site du studio. */
const SITE = import.meta.env.MODE === 'fichier' ? 'https://kestrafell.com/' : location.href.replace(/[?#].*$/, '')
const W = 1080
const H = 1350
const FONT = '"Atkinson Hyperlegible", sans-serif'

/** Coupe un texte en lignes qui tiennent dans la largeur. */
function wrap(pen: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = []
  for (const word of text.split(' ')) {
    const longer = out.length > 0 ? `${out.at(-1)} ${word}` : word
    if (out.length > 0 && pen.measureText(longer).width <= width) out[out.length - 1] = longer
    else out.push(word)
  }
  return out
}

/** Une affiche au format des publications Instagram, dessinée sur l'appareil. */
export async function poster({ title, covers, lines }: Share): Promise<File> {
  const canvas = h('canvas', { width: String(W), height: String(H) })
  const pen = canvas.getContext('2d')!
  await Promise.all(['110px Gloock', `40px ${FONT}`, `bold 40px ${FONT}`].map((x) => document.fonts.load(x)))
  const images = await Promise.all(covers.slice(0, 3).map(async (src) => { const x = new Image(); x.src = src; await x.decode(); return x }))
  pen.fillStyle = '#f4efe6'
  pen.fillRect(0, 0, W, H)
  pen.fillStyle = '#35343a'
  pen.textAlign = 'center'
  pen.font = '110px Gloock, serif'
  pen.fillText('Bastiac', W / 2, 150)
  let y = 215
  if (images.length > 0) {
    const gap = 30
    const height = Math.min(images.length === 1 ? 780 : 640, (W - 120 - gap * (images.length - 1)) / images.length * 4 / 3)
    const width = height * 3 / 4
    pen.strokeStyle = '#8b8577'
    images.forEach((x, i) => {
      const at = (W - images.length * width - (images.length - 1) * gap) / 2 + i * (width + gap)
      pen.drawImage(x, at, y, width, height)
      pen.strokeRect(at, y, width, height)
    })
    y += height + 90
  } else y += 60
  pen.font = '72px Gloock, serif'
  for (const line of wrap(pen, title, W - 140)) { pen.fillText(line, W / 2, y); y += 82 }
  y += 14
  // Un texte long rétrécit au lieu de déborder.
  for (let size = 57; ; size -= 3) {
    pen.font = `${size}px ${FONT}`
    const all = lines.flatMap((x) => [...wrap(pen, x, W - 160), ''])
    if (y + all.length * size * 1.3 > H - 90 && size > 18) continue
    for (const line of all) { pen.fillText(line, W / 2, y); y += size * (line ? 1.3 : 0.5) }
    break
  }
  pen.font = `32px ${FONT}`
  pen.fillText('Gratuit, sans pub, dans ton navigateur : kestrafell.com', W / 2, H - 45)
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  if (!blob) throw Error('image vide')
  return new File([blob], 'bastiac.png', { type: 'image/png' })
}

interface Tools {
  dialog: (title: string, body: (Node | false | undefined)[], ...buttons: HTMLButtonElement[]) => HTMLElement
  button: (text: string, act: () => void, props?: Record<string, string>) => HTMLButtonElement
  close: () => void
  copyButton: (text: string, content: () => string) => HTMLElement
}

/** Le menu du téléphone peut exister et refuser : fichier ouvert seul, aperçu dans une autre application. On ne le propose plus ensuite. */
let menu = typeof navigator.share === 'function' && isSecureContext

/** WhatsApp, courriel, copie et image à garder marchent partout. Le menu du téléphone s'y ajoute quand il répond. Rien ne part sans un choix. */
export function share({ dialog, button, close, copyButton }: Tools, { text: message, ...rest }: Share): void {
  const what = { ...rest, text: `${message}\n\nBastiac est gratuit et sans pub. Il se joue dans ton navigateur, sans rien installer : ${SITE}` }
  const text = encodeURIComponent(what.text)
  const away = (href: string, name: string): HTMLElement => h('a', { class: 'button', href, target: '_blank', rel: 'noopener noreferrer' }, name)
  const said = h('p', { role: 'status' })
  const others = h('div', {})
  const preview = h('div', { class: 'poster' })
  let image: { file: File; url: string } | undefined

  const open = async (data: ShareData): Promise<void> => {
    try { await navigator.share(data) } catch (e) {
      // Refermer le menu n'est pas une erreur.
      if ((e as Error).name === 'AbortError') return
      menu = false
      draw()
      said.textContent = data.files ? 'Le menu du téléphone est bloqué ici. Garde l\'image, puis choisis-la dans Instagram.' : 'Le menu du téléphone est bloqué ici. Choisis WhatsApp ou le courriel, ou copie le texte.'
    }
  }
  function draw(): void {
    others.replaceChildren(...(menu ? [button('Autre application…', () => void open({ text: what.text }), { 'data-key': 'message' })] : []))
    if (!image) return
    const { file, url } = image
    const can = menu && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
    preview.replaceChildren(h('img', { src: url, alt: `Affiche à partager : ${what.title}`, width: String(W), height: String(H) }),
      ...(can ? [button('Envoyer l\'image', () => void open({ files: [file] }), { 'data-key': 'image' })]
        : [h('a', { class: 'button', href: url, download: file.name }, 'Enregistrer l\'image'),
          h('p', { class: 'small' }, 'Si rien ne se passe, garde le doigt sur l\'image pour l\'enregistrer. Ouvre ensuite Instagram et choisis-la dans tes photos.')]))
  }

  dialog('Partager', [
    said,
    h('p', {}, h('b', {}, 'Un message')),
    h('p', { class: 'message' }, what.text),
    h('div', { class: 'stack' },
      h('div', { class: 'pair' }, away(`https://wa.me/?text=${text}`, 'WhatsApp'), away(`mailto:?subject=Bastiac&body=${text}`, 'Courriel')),
      others,
      copyButton('Copier le texte', () => what.text)),
    h('p', {}, h('b', {}, 'Une image, '), 'pour Instagram, Facebook ou un statut'),
    preview,
  ], button('Fermer', close))
  draw()

  // L'image est prête avant le toucher : le téléphone n'ouvre son menu que dans la foulée d'un geste.
  void poster(what).then(async (file) => {
    // Une adresse « data: » se garde avec un appui long, même là où « blob: » échoue.
    const url = await new Promise<string>((done, fail) => {
      const reader = new FileReader()
      reader.onload = () => done(String(reader.result))
      reader.onerror = () => fail(reader.error)
      reader.readAsDataURL(file)
    })
    image = { file, url }
    draw()
  }).catch(() => { preview.replaceChildren(h('p', { class: 'small' }, 'L\'image n\'a pas pu être dessinée.')) })
}
