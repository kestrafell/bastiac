// SPDX-License-Identifier: GPL-3.0-or-later
// Les suspects du manoir. Même cadrage, même lumière, même calme : un dessin ne doit accuser personne.
import { LEAD, PAPER, pencil } from './pencil.mjs'

/** Le visage, de face. `o` ne règle que des traits, jamais l'expression. */
export function face(p, o) {
  const X = (dx) => 300 + dx, both = (f) => { f(-1); f(1) }
  const { w, jaw, chin, age, brow, nose, lips } = o
  const outline = p.curve([[X(-w), 270], [X(-w - 1), 326], [X(-w * .95), 376], [X(-jaw), 424], [X(-jaw * .5), chin - 10], [300, chin], [X(jaw * .5), chin - 10], [X(jaw), 424], [X(w * .95), 376], [X(w + 1), 326], [X(w), 270], [X(w * .62), 186], [X(-w * .62), 186]], true)
  const neck = [[X(-o.neck), 420], [X(-o.neck - 4), 600], [X(o.neck + 4), 600], [X(o.neck), 420]]
  p.fill(neck); p.hatch(neck.map(([x, y]) => [x, Math.min(y, chin + 52)]), 70, 7, { o: .48 })
  p.line([[X(-o.neck), chin - 16], [X(-o.neck - 3), 534]], { w: 1.7 }); p.line([[X(o.neck), chin - 16], [X(o.neck + 3), 534]], { w: 1.7 })
  if (o.ears) both((s) => { const ear = p.curve([[X(s * (w - 2)), 306], [X(s * (w + 15)), 300], [X(s * (w + 17)), 326], [X(s * (w + 9)), 356], [X(s * (w - 4)), 360]]); p.fill(ear); p.line(ear, { w: 1.7 }); p.soft([[X(s * (w + 4)), 314], [X(s * (w + 11)), 322], [X(s * (w + 5)), 342]], { w: 1, o: .5 }) })
  p.fill(outline)
  p.soft([[X(-w), 286], [X(-w - 1), 326], [X(-w * .95), 376], [X(-jaw), 424], [X(-jaw * .5), chin - 10], [300, chin], [X(jaw * .5), chin - 10], [X(jaw), 424], [X(w * .95), 376], [X(w + 1), 326], [X(w), 286]], { w: 2 })
  p.hatch(p.curve([[X(w), 300], [X(w * .96), 376], [X(jaw), 424], [X(jaw * .5), chin - 14], [X(jaw * .56), 424], [X(w * .7), 376], [X(w * .78), 330]], true), 56, 7, { o: .42 })
  both((s) => {
    const x = X(s * o.eyes), y = 319
    p.fill(p.oval(x + 1, y, 8, 8.5), LEAD, .85); p.fill(p.oval(x + 4, y - 2, 1.9), PAPER)
    const lid = p.curve([[x - 24, y], [x - 10, y - o.open], [x + 10, y - o.open], [x + 24, y]])
    p.fill([...lid, [x + 24, y - 20], [x - 24, y - 20]]); p.line(lid, { w: 2.6 })
    p.soft([[x - 22, y - 9 - o.open * .4], [x, y - 13 - o.open * .5], [x + 22, y - 9 - o.open * .4]], { w: 1.1, o: .5 }); p.soft([[x - 17, y + 8], [x, y + 11], [x + 17, y + 8]], { w: 1.1, o: .5 })
    if (age > .4) { p.soft([[x - 19, y + 18], [x, y + 25], [x + 18, y + 19]], { w: 1, o: .3 + age * .25, passes: 1 }); for (let k = 0; k < 3; k++) p.line([[x + s * 27, y - 2 + k * 4], [x + s * 35, y - 4 + k * 7]], { w: .9, o: age * .45, passes: 1 }) }
    for (let k = 0; k < brow.n; k++) { const t = k / (brow.n - 1), bx = x + s * (-26 + t * 54), by = 296 - Math.sin(t * 2.5) * brow.arch; p.line([[bx, by + brow.h], [bx + s * 6, by - brow.h]], { w: brow.w, o: .72, passes: 1 }) }
  })
  p.soft([[306, 322], [309, 346], [300 + nose + 3, 372], [300 + nose, 382], [302, 386]], { w: 1.6 }); p.soft([[300 - nose + 2, 372], [300 - nose - 2, 379], [300 - nose + 5, 384]], { w: 1.4 }); p.soft([[292, 385], [299, 388], [305, 385]], { w: 1.7 })
  p.hatch([[309, 334], [314, 366], [322, 370], [316, 330]], 70, 5, { o: .36 })
  // Bouche fermée, droite, la même pour tous.
  p.soft([[300 - lips, 415], [300 - lips * .4, 413.5], [300, 416], [300 + lips * .4, 413.5], [300 + lips, 415]], { w: 2.3 })
  p.soft([[300 - lips * .7, 411], [292, 415 - o.full], [300, 417 - o.full], [308, 415 - o.full], [300 + lips * .7, 411]], { w: 1.1, o: .5 }); p.soft([[300 - lips * .55, 421 + o.full * .5], [300, 421 + o.full], [300 + lips * .55, 421 + o.full * .5]], { w: 1.3, o: .6 })
  if (o.full > 10) p.hatch(p.oval(300, 420, lips * .7, 5), 8, 3, { o: .35 })
  if (age > .3) both((s) => p.soft([[X(s * (nose + 15)), 380], [X(s * (nose + 28)), 398], [X(s * (nose + 33)), 414]], { w: 1.2, o: age * .7 }))
  if (age > .5) { p.soft([[264, 250], [300, 246], [336, 250]], { w: .9, o: .35, passes: 1 }); p.soft([[270, 263], [300, 259], [330, 263]], { w: .9, o: .3, passes: 1 }) }
}
/** Des mèches entre deux lignes. */
export const locks = (p, n, from, to, more) => { for (let i = 0; i < n; i++) { const t = i / (n - 1); p.soft(from.map(([a, b], k) => [a + (to[k][0] - a) * t + (p.r() - .5) * 3, b + (to[k][1] - b) * t + (p.r() - .5) * 3]), { w: 1.4, o: .55, passes: 1, shake: 1.6, ...more }) } }
export const flip = (list) => list.map(([x, y]) => [600 - x, y])
export function shoulders(p, half, top, tone = .4, angle = 74) {
  const c = p.curve([[300 - half, 800], [300 - half + 14, 690], [300 - half * .74, 616], [300 - 70, top], [300, top + 14], [300 + 70, top], [300 + half * .74, 616], [300 + half - 14, 690], [300 + half, 800]])
  p.fill(c); p.line(c, { w: 2.2 }); p.hatch(c, angle, 9, { o: tone, w: 1.5 })
  p.hatch([[330, 800], [345, 640], ...c.filter(([x]) => x > 372), [300 + half, 800]], 50, 11, { o: tone * .8, w: 1.4 })
}
const lapels = (p, y) => { for (const s of [-1, 1]) { const m = (x) => 300 + s * x, l = [[m(64), y - 36], [m(100), y + 6], [m(82), y + 52], [m(100), y + 66], [m(6), 800], [m(4), 770]]; p.fill(l); p.line(p.shut(l), { w: 2 }); p.hatch(l, s > 0 ? 60 : 82, 8, { o: .42 }) } }

export const SUSPECTS = {
  // Médecin de famille, la soixantaine.
  solange() {
    const p = pencil(211); shoulders(p, 212, 566)
    p.move(26); face(p, { w: 90, jaw: 66, chin: 466, neck: 44, eyes: 41, open: 6, age: .75, nose: 17, lips: 33, full: 8, brow: { n: 14, h: 2.6, w: 1.3, arch: 8 } })
    p.move(0)
    const roll = [[258, 566], [252, 498], [300, 512], [348, 498], [342, 566], [300, 582]], neck = p.curve(roll, true)
    p.fill(neck); p.line(neck, { w: 2 }); for (let i = 0; i < 11; i++) p.line([[258 + i * 8.4, 508 + Math.sin(i / 3.2) * 6], [256 + i * 8.8, 568]], { w: 1, o: .5, passes: 1 })
    lapels(p, 600); p.move(26)
    const hair = p.curve([[222, 262], [250, 216], [306, 204], [356, 222], [382, 268], [392, 330], [412, 338], [424, 292], [414, 220], [372, 160], [300, 138], [226, 160], [184, 222], [176, 294], [188, 340], [208, 330], [212, 286]], true)
    p.fill(hair)
    for (const f of [(l) => l, flip]) locks(p, 17, f([[304, 206], [262, 212], [226, 246], [212, 292], [206, 334]]), f([[300, 140], [232, 158], [188, 216], [178, 280], [190, 338]]), { o: .42 })
    for (let i = 0; i < 15; i++) { const t = Math.PI * (1 + i / 14), x = 300 + Math.cos(t) * 112, y = 262 + Math.sin(t) * 104; p.soft([[x - 13, y + 8], [x - 4, y - 8], [x + 8, y - 5], [x + 13, y + 9]], { w: 1.4, o: .55 }) }
    for (const x of [259, 341]) p.line(p.oval(x, 322, 31, 28), { w: 2.2 })
    p.soft([[290, 317], [300, 312], [310, 317]], { w: 2 }); p.line([[228, 318], [208, 312]], { w: 1.8 }); p.line([[372, 318], [392, 312]], { w: 1.8 })
    return p.svg()
  },
  // Neveu, trente-cinq ans.
  victor() {
    const p = pencil(223); shoulders(p, 232, 572, .5, 80)
    p.move(32); face(p, { w: 83, jaw: 64, chin: 482, neck: 50, eyes: 38, open: 8, age: .2, nose: 18, lips: 34, full: 9, ears: true, brow: { n: 19, h: 3.4, w: 1.8, arch: 5 } })
    p.move(0)
    for (const s of [-1, 1]) { const m = (x) => 300 + s * x, c = [[m(54), 520], [m(80), 566], [m(50), 640], [m(8), 640], [m(20), 604]]; p.fill(c); p.line(p.shut(c), { w: 2 }) }
    p.line([[300, 640], [300, 800]], { w: 1.4 }); lapels(p, 604); p.move(32)
    const hair = p.curve([[216, 300], [220, 252], [240, 224], [268, 232], [316, 212], [360, 226], [380, 254], [384, 300], [396, 296], [402, 230], [376, 168], [312, 138], [246, 150], [206, 196], [200, 296]], true)
    p.fill(hair)
    locks(p, 22, [[240, 226], [222, 252], [214, 298]], [[240, 152], [204, 202], [201, 294]])
    locks(p, 40, [[244, 226], [300, 216], [358, 226], [380, 256], [386, 298]], [[240, 152], [312, 137], [378, 168], [404, 232], [398, 296]], { o: .68 })
    return p.svg()
  },
  // Secrétaire depuis vingt ans, la cinquantaine.
  irene() {
    const p = pencil(227); shoulders(p, 204, 568, .28)
    p.move(36); face(p, { w: 84, jaw: 70, chin: 464, neck: 41, eyes: 39, open: 7, age: .5, nose: 15, lips: 30, full: 8, ears: true, brow: { n: 15, h: 2.2, w: 1.5, arch: 9 } })
    const bun = p.oval(300, 126, 46, 38); p.fill(bun); p.line(bun, { w: 1.8 }); for (let i = 1; i < 6; i++) p.line(p.oval(300 + i * 1.5, 127, 46 - i * 8, 38 - i * 6.5, 20 * i, 330 + 20 * i), { w: 1.5, o: .65, passes: 1, shake: 1.6 })
    const hair = p.curve([[216, 298], [222, 248], [256, 214], [300, 204], [344, 214], [378, 248], [384, 298], [394, 270], [388, 208], [350, 158], [300, 146], [250, 158], [212, 208], [206, 270]], true)
    p.fill(hair)
    for (const f of [(l) => l, flip]) locks(p, 20, f([[300, 204], [256, 214], [224, 248], [215, 296]]), f([[300, 146], [250, 158], [212, 208], [206, 280]]), { o: .68 })
    for (const s of [-1, 1]) { p.solid(p.oval(300 + s * 96, 366, 5)) }
    p.move(0)
    // Chemisier à lavallière
    const band = p.curve([[250, 528], [300, 546], [350, 528], [354, 558], [300, 578], [246, 558]], true); p.fill(band); p.line(band, { w: 2 })
    for (const s of [-1, 1]) { const m = (x) => 300 + s * x, loop = p.curve([[m(6), 574], [m(54), 548], [m(84), 572], [m(66), 604], [m(8), 590]], true), tail = [[m(4), 588], [m(20), 588], [m(46), 700], [m(16), 706]]; p.fill(tail); p.line(p.shut(tail), { w: 1.8 }); p.hatch(tail, 80, 7, { o: .3 }); p.fill(loop); p.line(loop, { w: 2 }); p.soft([[m(10), 582], [m(40), 574], [m(66), 578]], { w: 1.1, o: .5 }) }
    p.solid(p.oval(300, 582, 13, 12))
    for (const s of [-1, 1]) p.soft([[300 + s * 118, 600], [300 + s * 96, 680], [300 + s * 88, 800]], { w: 2 })
    return p.svg()
  },
  // Intendant depuis quarante ans, la soixantaine passée.
  basile() {
    const p = pencil(229); shoulders(p, 244, 580, .5, 84)
    p.move(36); face(p, { w: 96, jaw: 80, chin: 474, neck: 60, eyes: 41, open: 6, age: .85, nose: 23, lips: 30, full: 6, ears: true, brow: { n: 22, h: 5, w: 1.9, arch: 5 } })
    for (const f of [(l) => l, flip]) { const side = f([[204, 306], [208, 262], [222, 230], [206, 226], [190, 262], [190, 306]]); p.fill(side); locks(p, 13, f([[222, 230], [210, 262], [206, 304]]), f([[206, 226], [190, 262], [190, 300]]), { o: .5 }) }
    p.soft([[214, 236], [230, 192], [262, 166], [300, 158], [338, 166], [370, 192], [386, 236]], { w: 2 }); p.soft([[262, 184], [280, 176], [296, 174]], { w: 1, o: .35 })
    const tash = p.curve([[300, 392], [276, 390], [252, 402], [236, 424], [258, 422], [284, 414], [300, 410], [316, 414], [342, 422], [364, 424], [348, 402], [324, 390]], true)
    p.fill(tash); for (const f of [(l) => l, flip]) locks(p, 13, f([[298, 392], [272, 392], [240, 420]]), f([[298, 411], [276, 415], [246, 424]]), { o: .6, w: 1.6 })
    p.move(0)
    for (const s of [-1, 1]) { const m = (x) => 300 + s * x, c = [[m(62), 530], [m(74), 566], [m(34), 612], [m(4), 578]]; p.fill(c); p.line(p.shut(c), { w: 2 }) }
    const tie = [[288, 578], [312, 578], [318, 602], [330, 740], [300, 772], [270, 740], [282, 602]]; p.fill(tie); p.line(p.shut(tie), { w: 2 }); p.hatch(tie, 60, 4, { o: .75, w: 1.7 })
    for (const s of [-1, 1]) p.soft([[300 + s * 72, 590], [300 + s * 60, 690], [300 + s * 14, 798]], { w: 2.2 })
    return p.svg()
  },
  // Pianiste, la trentaine.
  nadia() {
    const p = pencil(233)
    p.move(40)
    const mass = p.curve([[300, 126], [212, 146], [162, 220], [142, 320], [132, 430], [150, 530], [214, 560], [386, 560], [450, 530], [468, 430], [458, 320], [438, 220], [388, 146]], true)
    p.fill(mass); p.hatch(mass.map(([x, y]) => [300 + (x - 300) * .93, 340 + (y - 340) * .95]), 84, 5, { o: .6, w: 1.6, loose: 1 }); p.move(0)
    shoulders(p, 192, 584, .08)
    const dress = p.curve([[116, 800], [122, 700], [176, 634], [236, 676], [300, 692], [364, 676], [424, 634], [478, 700], [484, 800]]); p.fill(dress); p.line(dress, { w: 2.2 }); p.hatch(dress, 76, 6, { o: .62, w: 1.7 }); p.hatch(dress, 44, 9, { o: .4 })
    p.move(40); face(p, { w: 84, jaw: 58, chin: 466, neck: 36, eyes: 40, open: 9, age: .1, nose: 16, lips: 31, full: 12, brow: { n: 17, h: 2.6, w: 1.7, arch: 9 } })
    p.move(0); p.soft([[262, 616], [300, 626], [338, 616]], { w: 1.2, o: .5 })
    p.move(40)
    for (const f of [(l) => l, flip]) {
      const side = f([[302, 188], [250, 206], [216, 262], [208, 340], [198, 430], [206, 540], [160, 536], [132, 430], [144, 310], [172, 210], [224, 144], [302, 128]]); p.fill(p.curve(side, true))
      for (let i = 0; i < 19; i++) { const t = i / 18, base = [[300, 188 - t * 58], [246 - t * 26, 210 - t * 62], [214 - t * 48, 268 - t * 48], [206 - t * 62, 350 - t * 26], [196 - t * 60, 440 - t * 6], [208 - t * 52, 540 - t * 10 + p.r() * 14]]
        const wave = p.curve(base).map(([x, y], k) => [x + Math.sin(k * .62 + i * .5) * Math.min(5, k * .4), y]); p.line(f(wave), { w: 1.6, o: .68, passes: 1, shake: 1.6 }) }
    }
    p.move(0)
    const beads = p.curve([[256, 584], [274, 622], [300, 636], [326, 622], [344, 584]]).filter((_, i) => i % 3 === 0); for (const [x, y] of beads) p.solid(p.oval(x, y, 5), { w: 1.2 })
    return p.svg()
  },
}
