// SPDX-License-Identifier: GPL-3.0-or-later
import type { Sound } from '../rules/types'
import { NOISES, type Noise } from './noises'
import { readJson, writeJson } from './save'

/** Des bruits courts, fabriqués par du code. Coupés au départ, et jamais un indice : ils suivent un geste ou un résultat déjà écrit à l'écran. */
export const RATE = 44_100
const KEY = 'bastiac.son'
/** Un téléphone a un petit haut-parleur : les bruits, courts, s'y perdent vite. */
const LOUD = 2

/** L'onde d'un bruit. Le même calcul donne toujours le même son. */
export function wave(from: Sound, name: Noise): Float32Array<ArrayBuffer> {
  const [seconds, peak, ...parts] = NOISES[from][name]
  const paints = parts.map((x) => x())
  let seed = 7
  const noise = (): number => { seed = (seed * 16_807) % 2_147_483_647; return seed / 1_073_741_823.5 - 1 }
  const out = new Float32Array(Math.round(seconds * RATE))
  for (let i = 0; i < out.length; i++) out[i] = paints.reduce((sum, paint) => sum + paint(i / RATE, noise), 0)
  const top = out.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
  // Un départ et une fin en douceur : sans eux, le haut-parleur claque.
  for (let i = 0; i < out.length; i++) out[i] *= LOUD * peak / top * Math.min(1, i / 60, (out.length - 1 - i) / 900)
  return out
}

/** Gardé aussi ici : un aperçu dans une application peut refuser la mémoire du navigateur. */
let on: boolean | undefined
export const soundOn = (): boolean => on ??= readJson(KEY) === true
let studio: AudioContext | undefined
const ready = new Map<string, AudioBuffer>()

export function noise(from: Sound, name: Noise): void {
  if (!soundOn()) return
  // Un son qui échoue ne doit jamais gêner la partie.
  try {
    studio ??= new AudioContext()
    void studio.resume().catch(() => {})
    let buffer = ready.get(from + name)
    if (!buffer) {
      const samples = wave(from, name)
      buffer = studio.createBuffer(1, samples.length, RATE)
      buffer.copyToChannel(samples, 0)
      ready.set(from + name, buffer)
    }
    const source = studio.createBufferSource()
    source.buffer = buffer
    source.connect(studio.destination)
    source.start()
  } catch { /* Pas de son sur cet appareil. */ }
}

export function switchSound(from: Sound): boolean {
  on = !soundOn()
  writeJson(KEY, on)
  noise(from, 'trouve')
  return soundOn()
}
