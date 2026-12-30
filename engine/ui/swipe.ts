// SPDX-License-Identifier: GPL-3.0-or-later
export type Direction = 'droite' | 'gauche' | 'haut' | 'bas'

const FAR = 60
const QUICK = { distance: 40, ms: 150 }
/** Un geste en diagonale ne compte pas : un axe doit dominer nettement. */
const CLEAR = 1.5
/** En dessous, le doigt a seulement tremblé. */
const STILL = 10

export function readSwipe(dx: number, dy: number, ms: number): Direction | null {
  const [x, y] = [Math.abs(dx), Math.abs(dy)]
  const [long, short] = [Math.max(x, y), Math.min(x, y)]
  if (long < (ms < QUICK.ms ? QUICK.distance : FAR) || long < short * CLEAR) return null
  if (x > y) return dx > 0 ? 'droite' : 'gauche'
  return dy > 0 ? 'bas' : 'haut'
}

/** Suit le doigt sur une carte. Un geste hésitant la ramène à sa place. */
export function followSwipe(card: HTMLElement, act: (direction: Direction) => void): void {
  let from: { id: number; x: number; y: number; time: number } | undefined
  let moved = false
  let sideways = false
  const back = (): void => { from = undefined; card.style.transform = '' }
  card.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || ![null, card].includes((e.target as Element).closest('button'))) return
    moved = false
    from = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp }
    card.setPointerCapture(e.pointerId)
  })
  card.addEventListener('pointermove', (e) => {
    if (from?.id !== e.pointerId) return
    const [dx, dy] = [e.clientX - from.x, e.clientY - from.y]
    sideways = Math.abs(dx) > Math.abs(dy)
    if (Math.max(Math.abs(dx), Math.abs(dy)) > STILL) moved = true
    card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 30}deg)`
  })
  card.addEventListener('pointerup', (e) => {
    if (from?.id !== e.pointerId) return
    const direction = readSwipe(e.clientX - from.x, e.clientY - from.y, e.timeStamp - from.time)
    back()
    if (direction) act(direction)
  })
  card.addEventListener('pointercancel', back)
  // Sinon Chrome croit à un défilement lancé, et avale le toucher qui suit. Le défilement vertical, lui, reste permis.
  card.addEventListener('touchmove', (e) => {
    if (from && e.cancelable && (sideways || getComputedStyle(card).touchAction === 'none')) e.preventDefault()
  }, { passive: false })
  // Glisser un bouton n'est pas le presser. Une touche du clavier (detail 0) presse toujours.
  card.addEventListener('click', (e) => { if (moved && e.detail > 0) e.stopImmediatePropagation() }, { capture: true })
}
