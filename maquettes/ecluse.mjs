// SPDX-License-Identifier: GPL-3.0-or-later
// Les suspects de l'écluse. Même cadrage et même calme que ceux du manoir. Une nuit d'été : cols ouverts.
import { pencil } from './pencil.mjs'
import { face, flip, locks, shoulders } from './suspects.mjs'

/** Un col ouvert et sa patte de boutons. */
export function shirt(p, y = 566) {
  for (const s of [-1, 1]) { const m = (x) => 300 + s * x, c = [[m(58), y - 40], [m(88), y + 8], [m(62), y + 72], [m(10), y + 40]]; p.fill(c); p.line(p.shut(c), { w: 2 }); p.hatch(c, s > 0 ? 60 : 80, 11, { o: .25 }) }
  p.line([[300, y + 48], [300, 800]], { w: 1.4 })
  for (const k of [96, 160]) p.line(p.oval(306, y + k, 4), { w: 1.2, passes: 1 })
}
const tee = (p, y = 560) => { p.soft([[238, y - 10], [262, y + 26], [300, y + 38], [338, y + 26], [362, y - 10]], { w: 2 }); p.soft([[230, y - 6], [258, y + 36], [300, y + 50], [342, y + 36], [370, y - 6]], { w: 1.4, o: .6 }) }

export const ECLUSE = {
  // Batelière, la cinquantaine. Un foulard noué sur les cheveux.
  odile() {
    const p = pencil(307); shoulders(p, 214, 574, .2); shirt(p)
    p.move(32); face(p, { w: 92, jaw: 74, chin: 468, neck: 48, eyes: 41, open: 6, age: .65, nose: 19, lips: 33, full: 8, ears: true, brow: { n: 16, h: 2.8, w: 1.6, arch: 6 } })
    const hair = p.curve([[210, 306], [216, 256], [250, 226], [300, 218], [350, 226], [384, 256], [390, 306], [398, 270], [384, 212], [300, 186], [216, 212], [202, 270]], true)
    p.fill(hair); for (const f of [(l) => l, flip]) locks(p, 13, f([[300, 218], [250, 226], [218, 256], [210, 302]]), f([[300, 190], [240, 204], [208, 240], [202, 290]]), { o: .55 })
    const scarf = p.curve([[198, 262], [206, 196], [246, 150], [300, 136], [354, 150], [394, 196], [402, 262], [362, 218], [300, 202], [238, 218]], true)
    p.fill(scarf); p.line(scarf, { w: 2.1 }); p.hatch(scarf, 58, 8, { o: .4 })
    for (const [x, y] of [[236, 190], [268, 168], [302, 180], [336, 162], [366, 196], [320, 150]]) p.solid(p.oval(x, y, 5), { w: 1.1 })
    const knot = [[392, 240], [430, 226], [438, 246], [410, 256], [432, 282], [416, 294], [394, 262]]; p.fill(knot); p.line(p.shut(knot), { w: 1.9 }); p.hatch(knot, 40, 6, { o: .4 })
    return p.svg()
  },
  // Son fils, dix-neuf ans.
  theo() {
    const p = pencil(311); shoulders(p, 206, 572, .12); tee(p)
    p.move(34); face(p, { w: 82, jaw: 62, chin: 468, neck: 42, eyes: 39, open: 9, age: 0, nose: 17, lips: 31, full: 10, ears: true, brow: { n: 17, h: 3, w: 1.7, arch: 5 } })
    const mop = p.curve([[208, 318], [206, 262], [230, 256], [248, 278], [270, 252], [296, 276], [322, 250], [346, 274], [372, 252], [392, 318], [408, 262], [396, 188], [352, 142], [290, 134], [228, 152], [194, 206], [194, 272]], true)
    p.fill(mop)
    for (let i = 0; i < 84; i++) { const u = i / 83 * 2 - 1, a = 300 + u * 97, end = 262 + Math.sin(i * .72) * 12 + u * u * 26; p.soft([[300 + u * 80, 136 + u * u * 46 + p.r() * 5], [a + 5, 178 + u * u * 34], [a + 5, 224 + u * u * 24], [a - 4, end]], { w: 1.5, o: .6, passes: 1, shake: 1.8 }) }
    return p.svg()
  },
  // Cafetier, soixante ans passés. Rond, chauve, moustache courte, bretelles de tablier.
  raymond() {
    const p = pencil(313); shoulders(p, 248, 582, .14); shirt(p, 572)
    p.move(34); face(p, { w: 102, jaw: 90, chin: 474, neck: 64, eyes: 42, open: 6, age: .7, nose: 24, lips: 32, full: 7, ears: true, brow: { n: 18, h: 3.6, w: 1.7, arch: 8 } })
    p.soft([[200, 292], [208, 226], [244, 178], [300, 160], [356, 178], [392, 226], [400, 292]], { w: 2 }); p.soft([[258, 192], [282, 180], [304, 178]], { w: 1, o: .35 })
    for (const f of [(l) => l, flip]) { const side = f([[202, 322], [202, 278], [212, 250], [194, 262], [184, 300], [188, 330]]); p.fill(p.curve(side, true)); locks(p, 10, f([[212, 250], [204, 284], [202, 320]]), f([[196, 258], [186, 292], [188, 328]]), { o: .55 }) }
    const tash = p.curve([[300, 394], [274, 393], [254, 404], [256, 412], [282, 409], [300, 407], [318, 409], [344, 412], [346, 404], [326, 393]], true)
    p.fill(tash); for (const f of [(l) => l, flip]) locks(p, 12, f([[297, 394], [276, 395]]), f([[296, 408], [256, 410]]), { o: .65, w: 1.6 })
    p.move(0)
    for (const s of [-1, 1]) { const m = (x) => 300 + s * x, b = [[m(112), 604], [m(134), 610], [m(112), 800], [m(88), 800]]; p.fill(b); p.line(p.shut(b), { w: 2 }); p.hatch(b, 70, 6, { o: .5 }) }
    return p.svg()
  },
  // Ingénieure, quarante ans. Cheveux courts et lisses, blouson de chantier.
  helene() {
    const p = pencil(317); shoulders(p, 208, 570, .34, 80); shirt(p, 560)
    p.move(34); face(p, { w: 84, jaw: 62, chin: 470, neck: 40, eyes: 40, open: 8, age: .32, nose: 16, lips: 31, full: 10, brow: { n: 17, h: 2.4, w: 1.7, arch: 7 } })
    const bob = p.curve([[250, 206], [306, 226], [360, 250], [384, 300], [386, 372], [396, 424], [424, 412], [430, 316], [416, 222], [370, 160], [300, 138], [230, 156], [184, 218], [170, 316], [176, 412], [204, 424], [212, 372], [212, 300], [226, 246]], true)
    p.fill(bob)
    locks(p, 26, [[250, 204], [226, 246], [212, 306], [211, 372], [204, 422]], [[270, 142], [212, 172], [174, 256], [170, 340], [178, 412]], { o: .6 })
    locks(p, 34, [[250, 204], [310, 226], [364, 252], [386, 310], [387, 372], [396, 422]], [[270, 142], [350, 146], [408, 206], [430, 300], [428, 360], [422, 412]], { o: .6 })
    return p.svg()
  },
  // En vacances, quarante-cinq ans. Barbe courte, tee-shirt, courroie d'appareil photo.
  denis() {
    const p = pencil(331); shoulders(p, 226, 576, .1); tee(p, 564)
    p.move(34); face(p, { w: 88, jaw: 72, chin: 476, neck: 50, eyes: 40, open: 7, age: .42, nose: 20, lips: 31, full: 8, ears: true, brow: { n: 19, h: 3.4, w: 1.7, arch: 5 } })
    for (let i = 0; i < 120; i++) { const t = Math.PI * (.04 + .92 * p.r()), d = .8 + p.r() * .2, x = 300 + Math.cos(t) * 84 * d, y = 384 + Math.sin(t) * 90 * d; if (Math.abs(x - 300) < 42 && y < 432) continue; p.line([[x, y], [x + (x - 300) * .03, y + 8]], { w: 1.3, o: .6, passes: 1 }) }
    for (let i = 0; i < 26; i++) { const x = 264 + i * 2.8; p.line([[x, 398 + Math.abs(x - 300) * .1], [x + (x - 300) * .08, 407 + Math.abs(x - 300) * .12]], { w: 1.3, o: .6, passes: 1 }) }
    const hair = p.curve([[210, 310], [214, 260], [234, 230], [256, 206], [300, 198], [350, 208], [374, 234], [386, 262], [390, 310], [402, 262], [390, 190], [346, 150], [290, 142], [236, 156], [204, 200], [198, 264]], true)
    p.fill(hair); locks(p, 44, [[234, 230], [262, 206], [306, 198], [354, 210], [384, 258], [389, 306]], [[222, 172], [262, 148], [312, 143], [366, 164], [398, 224], [400, 288]], { o: .52 }); locks(p, 14, [[236, 230], [216, 262], [211, 306]], [[222, 172], [201, 220], [199, 286]], { o: .52 })
    p.move(0); for (const s of [-1, 1]) { const m = (x) => 300 + s * x, b = [[m(84), 560], [m(98), 566], [m(44), 800], [m(28), 800]]; p.fill(b); p.line(p.shut(b), { w: 1.8 }); p.hatch(b, 70, 4, { o: .75 }) }
    return p.svg()
  },
}
