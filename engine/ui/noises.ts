// SPDX-License-Identifier: GPL-3.0-or-later
import type { Sound } from '../rules/types'

/** Les cinq moments qui font un bruit, les mêmes dans toutes les enquêtes. Seule la matière change. */
export type Noise = 'glisse' | 'epingle' | 'trouve' | 'rate' | 'fin'
/** Une onde dessinée au fil du temps. `noise` donne du souffle. */
type Paint = (t: number, noise: () => number) => number
type Part = () => Paint
/** Sa durée en secondes, sa force entre 0 et 1, et ce qui la compose. */
type Recipe = [seconds: number, peak: number, ...parts: Part[]]

const tone = (t: number, hertz: number, fade: number): number => t < 0 ? 0 : Math.sin(2 * Math.PI * hertz * t) * Math.exp(-t / fade)
/** Un bruit filtré : `low` coupe l'aigu, `high` coupe le grave, entre 0 et 1. */
function hush(low: number, high: number): (x: number) => number {
  let a = 0, b = 0
  return (x) => { a += low * (x - a); b += high * (a - b); return a - b }
}

/** Un objet frappé à l'instant `at` : chaque hauteur sonne un peu moins que la précédente. */
const hit = (at: number, hertz: number[], fade: number, gain = 1): Part => () => (t) => gain * hertz.reduce((sum, x, i) => sum + tone(t - at, x, fade / (1 + i * .5)) / (1 + i * .6), 0)
/** Un frottement : il monte, puis retombe. */
const rub = (at: number, seconds: number, low: number, high: number, gain = 1): Part => () => {
  const f = hush(low, high), g = hush(low, .01)
  return (t, noise) => { const x = g(f(noise())); return t < at || t > at + seconds ? 0 : gain * x * Math.sin(Math.PI * (t - at) / seconds) ** 2 }
}
/** Un petit choc sec. */
const tick = (at: number, fade: number, low: number, high: number, gain = 1): Part => () => {
  const f = hush(low, high), g = hush(low, .01)
  return (t, noise) => { const x = g(f(noise())); return t < at ? 0 : gain * x * Math.exp(-(t - at) / fade) }
}
/** Une goutte : elle tombe et sa note remonte. */
const drop = (at: number, hertz: number, gain = 1): Part => () => (t) => gain * tone(t - at, hertz * (1 + Math.max(0, t - at) * 2.2), .045)
/** Une note tenue, sans attaque. */
const beep = (at: number, seconds: number, hertz: number, gain = 1): Part => () => (t) => t < at || t > at + seconds ? 0 : gain * Math.sin(2 * Math.PI * hertz * (t - at)) * Math.sin(Math.PI * (t - at) / seconds)
/** De l'eau qu'on berce. */
const swell = (seconds: number, beat: number, gain = 1): Part => () => {
  const f = hush(.07, .01)
  return (t, noise) => gain * f(noise()) * Math.sin(Math.PI * t / seconds) ** 2 * (.55 + .45 * Math.sin(2 * Math.PI * beat * t))
}

export const NOISES: Record<Sound, Record<Noise, Recipe>> = {
  // Papier photo, pince à linge, appareil, bac du révélateur.
  tirage: {
    glisse: [.2, .16, () => { const f = hush(.3, .06), g = hush(.3, .01); return (t, noise) => g(f(noise())) * Math.sin(Math.PI * Math.min(1, t / .2)) ** 2 }],
    epingle: [.12, .3, () => (t) => tone(t, 1150, .012) + .5 * tone(t, 2310, .006) + .7 * tone(t - .035, 820, .016)],
    trouve: [.32, .32, () => {
      const f = hush(.4, .12), g = hush(.4, .02)
      return (t, noise) => {
        const x = 1.6 * g(f(noise()))
        const snap = (at: number, fade: number): number => t < at ? 0 : Math.exp(-(t - at) / fade)
        return x * (1.2 * snap(0, .012) + snap(.13, .02)) + .35 * tone(t, 1900, .01) + .4 * tone(t - .13, 1300, .02)
      }
    }],
    // Assez aigu pour qu'un petit haut-parleur le rende.
    rate: [.24, .34, () => { const f = hush(.05, .005); return (t, noise) => tone(t, 150 - 120 * t, .06) + .8 * tone(t, 330 - 200 * t, .04) + .35 * tone(t, 610, .015) + f(noise()) * Math.exp(-t / .02) }],
    fin: [2, .24, () => {
      const f = hush(.07, .01)
      const drops: [number, number][] = [[.18, 620], [.52, 840], [.74, 700], [1.12, 980], [1.36, 760]]
      return (t, noise) => {
        const rise = Math.sin(Math.PI * t / 2) ** 2 * (.55 + .45 * Math.sin(2 * Math.PI * 1.1 * t))
        return 1.1 * f(noise()) * rise + drops.reduce((sum, [at, hertz]) => sum + .3 * tone(t - at, hertz * (1 + Math.max(0, t - at) * 2.2), .045), 0)
      }
    }],
  },
  // Papier épais, mine de plomb, bois ciré.
  crayon: {
    glisse: [.24, .15, rub(0, .24, .2, .04)],
    epingle: [.2, .2, rub(0, .08, .4, .15), rub(.09, .1, .4, .15, .8)],
    trouve: [.5, .24, rub(0, .1, .4, .15), rub(.1, .1, .4, .15, .8), rub(.2, .16, .4, .15), hit(.4, [520, 1180], .025, .5)],
    rate: [.26, .32, hit(0, [190, 415, 760], .055), tick(0, .01, .2, .02, .6)],
    fin: [1.3, .28, rub(0, .4, .2, .03, 1.4), rub(.35, .35, .15, .03), hit(.85, [170, 360, 690], .08, .8), tick(.85, .03, .15, .01, 1.2)],
  },
  // Eau du canal, coque, chaîne d'amarrage.
  eau: {
    glisse: [.34, .17, rub(0, .34, .09, .015)],
    epingle: [.2, .26, drop(0, 640), drop(.06, 910, .5)],
    trouve: [.6, .22, hit(0, [1240, 2890, 4110], .1), hit(.11, [1390, 3170], .12, .7), tick(0, .006, .4, .1)],
    rate: [.34, .32, hit(0, [165, 345, 560], .08), rub(.04, .28, .08, .015, .8)],
    fin: [2, .24, swell(2, 1.4, 1.2), drop(.3, 560, .2), drop(1.05, 720, .2), hit(1.35, [980, 2310], .14, .1)],
  },
  // Billet, poinçon, sonnette du quai, roues sur les joints.
  rail: {
    glisse: [.15, .16, rub(0, .15, .3, .08)],
    epingle: [.16, .3, tick(0, .008, .4, .06, 1.4), hit(0, [900, 2150], .012, .5), hit(.07, [640, 1510], .016, .6)],
    trouve: [.8, .2, hit(0, [1568, 3140, 4230], .22), tick(0, .004, .4, .1, .6)],
    rate: [.3, .32, hit(0, [175, 370, 910], .07), hit(.06, [240, 590], .05, .6), tick(0, .012, .25, .03, .8)],
    fin: [2, .28, ...[0, .15, .62, .77, 1.24, 1.39].flatMap((at, i) => [hit(at, [185, 380, 820], .05, 1 - i * .14), tick(at, .02, .15, .02, 1 - i * .14)])],
  },
  // Touches de clavier et notes douces.
  ecran: {
    glisse: [.12, .11, beep(0, .12, 520), beep(0, .12, 780, .3)],
    epingle: [.1, .26, tick(0, .005, .4, .08), hit(0, [1450], .006, .4), hit(.05, [980], .008, .4)],
    trouve: [.36, .15, beep(0, .14, 660), beep(.14, .22, 990)],
    rate: [.36, .18, beep(0, .16, 392), beep(.15, .21, 330), beep(.15, .21, 660, .25)],
    fin: [1.1, .15, beep(0, .4, 440), beep(.22, .5, 554, .8), beep(.45, .65, 660, .9)],
  },
  // Ciseaux, feuilles de couleur, carton.
  papier: {
    glisse: [.18, .16, rub(0, .18, .35, .1)],
    epingle: [.2, .22, rub(0, .1, .45, .2), hit(.09, [3150, 4720], .012, .25), tick(.09, .008, .45, .15, .8)],
    trouve: [.5, .24, ...[0, .16, .32].flatMap((at) => [rub(at, .1, .45, .2), hit(at + .09, [3150, 4720], .012, .25), tick(at + .09, .008, .45, .15, .8)])],
    rate: [.22, .32, hit(0, [215, 450], .04), tick(0, .02, .12, .02, 1.4)],
    fin: [1.4, .22, ...Array.from({ length: 9 }, (_, i) => rub(i * .1, .13, .4, .12, .6 + .05 * i)), rub(.95, .4, .25, .06), hit(1.05, [240, 520], .04, .4)],
  },
  // Chiffon, craie, règle, cloche de la cour.
  craie: {
    glisse: [.28, .15, rub(0, .28, .12, .03)],
    epingle: [.1, .28, hit(0, [1720, 2680], .009), tick(0, .008, .4, .1)],
    trouve: [.44, .24, hit(0, [1720, 2680], .009, .6), rub(.02, .1, .4, .14), rub(.15, .28, .4, .14, 1.2)],
    rate: [.24, .32, hit(0, [235, 620, 1180], .045), tick(0, .006, .3, .04)],
    fin: [1.9, .18, ...[0, .28, .56].map((at) => hit(at, [1046, 2093, 2790], .3, 1 - at * .6))],
  },
  // Page tournée, buvard, plume d'acier.
  plume: {
    glisse: [.36, .15, rub(0, .22, .25, .05), rub(.12, .24, .3, .09, .8)],
    epingle: [.16, .26, hit(0, [430, 880], .02, .7), tick(0, .025, .12, .02)],
    trouve: [.56, .2, rub(0, .12, .4, .22), rub(.13, .08, .4, .22, .8), rub(.24, .3, .4, .22)],
    rate: [.28, .32, hit(0, [180, 385], .05), tick(0, .03, .12, .01, 1.4)],
    fin: [1.2, .26, rub(0, .36, .25, .05), rub(.2, .34, .3, .08, .8), hit(.8, [200, 420], .05, .6), tick(.8, .04, .12, .01, 1.6)],
  },
  // Diamant sur le vinyle, bras de la platine, basses derrière une porte.
  basse: {
    glisse: [.2, .15, rub(0, .2, .22, .05), tick(.07, .004, .4, .1, .5), tick(.14, .004, .4, .1, .4)],
    epingle: [.16, .28, tick(0, .006, .4, .08), hit(0, [720, 1640], .01, .6), rub(.04, .12, .3, .1, .5)],
    trouve: [.5, .22, hit(0, [330, 660, 990], .07), hit(.14, [440, 880, 1320], .07), hit(.28, [660, 1320, 1980], .12)],
    rate: [.34, .3, rub(0, .1, .3, .12, 1.2), rub(.1, .12, .18, .06, 1.3), hit(.22, [170, 345, 560], .05)],
    fin: [2, .28, ...[0, .48, .96, 1.44].flatMap((at, i) => [hit(at, [150, 300, 455], .09, 1 - i * .16), tick(at + .24, .016, .35, .14, .5 - i * .08)]), swell(2, 2.1, .2)],
  },
}
