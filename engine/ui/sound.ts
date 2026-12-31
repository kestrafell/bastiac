// SPDX-License-Identifier: GPL-3.0-or-later
import { readJson, writeJson } from './save'

/** Des bruits courts, fabriqués par du code. Coupés au départ, et jamais un indice : ils suivent un geste ou un résultat déjà écrit à l'écran. */
export type Noise = 'glisse' | 'epingle' | 'trouve' | 'rate' | 'fin'
export const RATE = 44_100
const KEY = 'bastiac.son'

type Paint = (t: number, noise: () => number) => number
const tone = (t: number, hertz: number, fade: number): number => t < 0 ? 0 : Math.sin(2 * Math.PI * hertz * t) * Math.exp(-t / fade)
/** Un bruit filtré : `low` coupe l'aigu, `high` coupe le grave, entre 0 et 1. */
function hush(low: number, high: number): (x: number) => number {
  let a = 0, b = 0
  return (x) => { a += low * (x - a); b += high * (a - b); return a - b }
}

/** « Tirage » : la pince à linge, l'appareil photo, le bac du révélateur. */
const TIRAGE: Record<Noise, [seconds: number, peak: number, paint: () => Paint]> = {
  // Du papier épais sur une table.
  glisse: [.2, .16, () => { const f = hush(.3, .06), g = hush(.3, .01); return (t, noise) => g(f(noise())) * Math.sin(Math.PI * Math.min(1, t / .2)) ** 2 }],
  // Deux morceaux de bois qui se referment.
  epingle: [.12, .3, () => (t) => tone(t, 1150, .012) + .5 * tone(t, 2310, .006) + .7 * tone(t - .035, 820, .016)],
  // Un déclencheur : le rideau s'ouvre, puis se ferme.
  trouve: [.32, .32, () => {
    const f = hush(.4, .12), g = hush(.4, .02)
    return (t, noise) => {
      const x = 1.6 * g(f(noise()))
      const snap = (at: number, fade: number): number => t < at ? 0 : Math.exp(-(t - at) / fade)
      return x * (1.2 * snap(0, .012) + snap(.13, .02)) + .35 * tone(t, 1900, .01) + .4 * tone(t - .13, 1300, .02)
    }
  }],
  // Un livre qu'on repose. Assez aigu pour qu'un petit haut-parleur le rende.
  rate: [.24, .34, () => { const f = hush(.05, .005); return (t, noise) => tone(t, 150 - 120 * t, .06) + .8 * tone(t, 330 - 200 * t, .04) + .35 * tone(t, 610, .015) + f(noise()) * Math.exp(-t / .02) }],
  // Le bac qu'on berce, et quelques gouttes.
  fin: [2, .24, () => {
    const f = hush(.07, .01)
    const drops: [number, number][] = [[.18, 620], [.52, 840], [.74, 700], [1.12, 980], [1.36, 760]]
    return (t, noise) => {
      const swell = Math.sin(Math.PI * t / 2) ** 2 * (.55 + .45 * Math.sin(2 * Math.PI * 1.1 * t))
      return 1.1 * f(noise()) * swell + drops.reduce((sum, [at, hertz]) => sum + .3 * tone(t - at, hertz * (1 + Math.max(0, t - at) * 2.2), .045), 0)
    }
  }],
}

/** L'onde d'un bruit. Le même calcul donne toujours le même son. */
export function wave(name: Noise): Float32Array<ArrayBuffer> {
  const [seconds, peak, make] = TIRAGE[name]
  const paint = make()
  let seed = 7
  const noise = (): number => { seed = (seed * 16_807) % 2_147_483_647; return seed / 1_073_741_823.5 - 1 }
  const out = new Float32Array(Math.round(seconds * RATE))
  for (let i = 0; i < out.length; i++) out[i] = paint(i / RATE, noise)
  const top = out.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
  // Un départ et une fin en douceur : sans eux, le haut-parleur claque.
  for (let i = 0; i < out.length; i++) out[i] *= peak / top * Math.min(1, i / 60, (out.length - 1 - i) / 900)
  return out
}

export const soundOn = (): boolean => readJson(KEY) === true
let studio: AudioContext | undefined
const ready = new Map<Noise, AudioBuffer>()

export function noise(name: Noise): void {
  if (!soundOn()) return
  // Un son qui échoue ne doit jamais gêner la partie.
  try {
    studio ??= new AudioContext()
    void studio.resume().catch(() => {})
    let buffer = ready.get(name)
    if (!buffer) {
      const samples = wave(name)
      buffer = studio.createBuffer(1, samples.length, RATE)
      buffer.copyToChannel(samples, 0)
      ready.set(name, buffer)
    }
    const source = studio.createBufferSource()
    source.buffer = buffer
    source.connect(studio.destination)
    source.start()
  } catch { /* Pas de son sur cet appareil. */ }
}

export function switchSound(): boolean {
  writeJson(KEY, !soundOn())
  noise('epingle')
  return soundOn()
}
