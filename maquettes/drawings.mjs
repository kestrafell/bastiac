// SPDX-License-Identifier: GPL-3.0-or-later
// Les esquisses. Chaque dessin fait 600 × 800. Une seule lumière par couverture.
import { ink, LEAD, PAPER, pencil } from './pencil.mjs'
import { ECLUSE, shirt } from './ecluse.mjs'
import { shoulders, SUSPECTS } from './suspects.mjs'

const titled = (p, title) => `${p.svg()}<g stroke="none" font-family="Gloock">`
  + `<text x="44" y="66" font-size="21" letter-spacing="6" fill="${LEAD}">BASTIAC</text></g><g stroke="none" fill="${LEAD}" font-family="Gloock"><text x="42" y="748" font-size="66">${title}</text></g>`

function fir(p, x, y, h) {
  p.line([[x, y - h], [x + 1, y]], { w: 1.3 })
  for (let i = 1; i < 13; i++) {
    const at = y - h + h * i / 13, half = h * .27 * i / 13
    for (const side of [-1, 1]) p.line([[x, at - 4], [x + side * half * (.8 + p.r() * .4), at + half * .35]], { w: 1.5, passes: 2, shake: 2.4, o: .75 })
  }
}
const flakes = (p, n, y0, y1) => { for (let i = 0; i < n; i++) { const [x, y, s] = [p.r() * 600, y0 + p.r() * (y1 - y0), 1 + p.r() * 1.6]; p.line(p.oval(x, y, s), { w: 1, passes: 1, o: .5, shake: .3 }) } }

/** Judith Bastiac de dos : manteau long, col relevé, cheveux courts. Les pieds sont en (x, y). */
function back(p, x, y, h) {
  const at = (a, b) => [x + a * h, y + b * h]
  const coat = p.curve([at(-.05, -.83), at(-.125, -.79), at(-.155, -.62), at(-.165, -.42), at(-.13, -.38), at(-.15, -.12), at(-.02, -.1), at(.14, -.12), at(.125, -.38), at(.165, -.42), at(.15, -.63), at(.12, -.79), at(.05, -.83)])
  for (const s of [-1, 1]) {
    p.hatch([at(s * .02, -.13), at(s * .09, -.13), at(s * .08, -.02), at(s * .03, -.02)], 88, 3, { o: .9, w: 2 })
    p.soft([at(s * .025, -.03), at(s * .03, 0), at(s * .09, 0), at(s * .085, -.03)], { w: 2.4 })
  }
  p.fill(coat); p.line(p.shut(coat), { w: 2 })
  p.hatch(coat, 78, 5, { o: .62, w: 1.6 }); p.hatch(coat.filter(([a]) => a > x - .02 * h), 58, 6, { o: .55, w: 1.5 })
  p.line([at(.005, -.74), at(.01, -.12)], { w: 1.8 }); p.soft([at(-.12, -.5), at(0, -.48), at(.12, -.5)], { w: 1.8 })
  p.soft([at(-.105, -.72), at(-.11, -.55), at(-.12, -.4)], { w: 1.4 }); p.soft([at(.1, -.72), at(.105, -.55), at(.115, -.4)], { w: 1.4 })
  const collar = [at(-.075, -.8), at(-.062, -.875), at(.062, -.875), at(.075, -.8)]
  p.solid(collar); p.hatch(collar, 10, 4, { o: .5 })
  const hair = p.curve([at(-.062, -.865), at(-.075, -.93), at(-.045, -.99), at(.005, -1), at(.055, -.985), at(.076, -.93), at(.06, -.865), at(0, -.852)], true)
  p.fill(hair); p.line(hair, { w: 1.7 })
  p.hatch(hair, 84, Math.max(2.5, h * .012), { o: .6, w: 1.4 })
  for (let i = -5; i <= 5; i++) p.soft([at(.005, -.985), at(i * .0125, -.94), at(i * .0115, -.865)], { w: 1.2, passes: 1, o: .65 })
}

/** La même en été : chemisier à manches courtes, jupe longue, cheveux relevés. */
function summer(p, x, y, h) {
  const at = (a, b) => [x + a * h, y + b * h]
  for (const s of [-1, 1]) {
    p.line([at(s * .045, -.14), at(s * .04, -.02)], { w: 2.4 }); p.soft([at(s * .025, 0), at(s * .055, -.025), at(s * .08, 0)], { w: 2.2 })
    p.soft([at(s * .125, -.62), at(s * .15, -.52), at(s * .135, -.4)], { w: 2.6 })
  }
  const skirt = p.curve([at(-.08, -.52), at(-.115, -.36), at(-.15, -.13), at(0, -.11), at(.15, -.13), at(.115, -.36), at(.08, -.52)])
  p.fill(skirt); p.line(p.shut(skirt), { w: 2 }); p.hatch(skirt, 84, 4.5, { o: .7, w: 1.6 })
  const top = p.curve([at(-.045, -.83), at(-.12, -.79), at(-.155, -.63), at(-.105, -.61), at(-.08, -.51), at(.08, -.51), at(.105, -.61), at(.155, -.63), at(.12, -.79), at(.045, -.83)])
  p.solid(top, { w: 2 }); p.hatch(top.filter(([a]) => a > x), 60, 8, { o: .3 }); p.line([at(-.085, -.515), at(.085, -.515)], { w: 2.6 })
  p.solid([at(-.03, -.82), at(-.03, -.88), at(.03, -.88), at(.03, -.82)], { w: 1.5 })
  for (const [cx, cy, a, b] of [[0, -.93, .062, .068], [.004, -1.005, .036, .032]]) { const o = p.oval(...at(cx, cy), a * h, b * h); p.fill(o); p.line(o, { w: 1.7 }); p.hatch(o, 76, 2.6, { o: .75, w: 1.4 }) }
}

// ---- 1. De loin : beaucoup de papier blanc, le lieu tout petit ----
const far = {
  manoir() {
    const p = pencil(31)
    p.soft([[0, 330], [110, 300], [220, 322], [360, 286], [480, 312], [600, 290]], { w: 1.1, o: .45 })
    p.hatch([[0, 332], [110, 302], [220, 324], [360, 288], [480, 314], [600, 292], [600, 350], [0, 372]], 70, 11, { o: .25, w: 1 })
    for (const [x, y, h] of [[92, 418, 74], [122, 420, 92], [152, 416, 60], [468, 410, 80], [500, 414, 104], [534, 412, 70]]) fir(p, x, y, h)
    p.solid(p.box(214, 340, 176, 76)); p.hatch(p.box(214, 340, 176, 76), 82, 7, { o: .42 })
    const roof = [[204, 340], [226, 300], [378, 300], [400, 340]]
    p.solid(roof); p.hatch(roof.map(([x, y]) => [x, y]), 12, 6, { o: .3 })
    const gable = [[278, 416], [278, 318], [302, 282], [326, 318], [326, 416]]
    p.solid(gable); p.line([[272, 322], [302, 278], [332, 322]], { w: 2 }); p.hatch(gable, 74, 8, { o: .32 })
    for (const x of [240, 358]) { p.solid(p.box(x, 278, 12, 26)); p.hatch(p.box(x, 278, 12, 26), 80, 3) }
    for (const x of [224, 248, 338, 364]) for (const y of [352, 384]) { p.solid(p.box(x, y, 12, 18), { w: 1.2 }); p.hatch(p.box(x, y, 12, 18), 60, 3, { o: .7 }) }
    const lit = p.box(295, 328, 14, 24); p.fill(lit); p.glow(lit, 4); p.line(p.shut(lit), { w: 1.6 }); p.line([[302, 328], [302, 352]], { w: 1.2 })
    p.solid(p.box(294, 390, 16, 26), { w: 1.5 }); p.hatch(p.box(294, 390, 16, 26), 88, 3)
    p.soft([[0, 440], [130, 420], [260, 418], [380, 418], [500, 416], [600, 428]], { w: 1.4 })
    p.soft([[298, 420], [288, 470], [318, 530], [280, 600], [310, 670]], { w: 1.1, o: .4 }); p.soft([[312, 420], [318, 470], [356, 530], [330, 600], [384, 670]], { w: 1.1, o: .4 })
    p.soft([[20, 540], [90, 528], [170, 536]], { o: .3, w: 1 }); p.soft([[440, 580], [520, 566], [590, 572]], { o: .3, w: 1 })
    back(p, 318, 634, 118)
    flakes(p, 60, 90, 660)
    return titled(p, 'Le manoir')
  },
  ferry() {
    const p = pencil(57)
    p.soft([[0, 372], [300, 370], [600, 373]], { w: 1.2, o: .6 })
    p.solid([[196, 352], [412, 352], [394, 384], [214, 384]]); p.hatch([[196, 352], [412, 352], [394, 384], [214, 384]], 80, 5, { o: .6 })
    p.solid(p.box(226, 326, 150, 26)); p.solid(p.box(252, 306, 88, 20)); p.solid([[288, 306], [292, 276], [314, 276], [318, 306]]); p.hatch(p.box(290, 278, 24, 26), 70, 4)
    p.soft([[304, 270], [330, 240], [390, 236], [450, 206], [540, 210]], { o: .3, w: 1.3 }); p.soft([[312, 272], [350, 254], [410, 252], [490, 226]], { o: .25, w: 1.2 })
    for (let i = 0; i < 7; i++) { const o = p.oval(242 + i * 20, 339, 5); p.fill(o); if (i === 5) p.glow(o, 3); else p.hatch(o, 60, 3, { o: .7 }); p.line(o, { w: 1.2 }) }
    for (let row = 0; row < 15; row++) for (let i = 0; i < 6 - row * .15; i++) { const [x, y, w] = [p.r() * 560, 392 + row * 13 + p.r() * 6, 24 + p.r() * 40]; p.soft([[x, y], [x + w / 2, y - 3], [x + w, y]], { o: .38, w: 1.1, passes: 1 }) }
    p.fill([[0, 606], [600, 596], [600, 800], [0, 800]]); p.soft([[0, 606], [220, 602], [400, 606], [600, 596]], { w: 1.6 })
    for (let i = 0; i < 7; i++) p.line([[i * 96 - 10, 604], [i * 96 - 34, 668]], { o: .3, w: 1 })
    back(p, 300, 644, 118)
    return titled(p, 'Le dernier ferry')
  },
  loge() {
    const p = pencil(83)
    for (let row = 0; row < 3; row++) {
      const y = 190 + row * 92
      p.soft([[40, y + 60], [170, y + 76], [300, y + 81], [430, y + 76], [560, y + 60]], { w: 1.6 }); p.soft([[40, y + 78], [170, y + 94], [300, y + 99], [430, y + 94], [560, y + 78]], { w: 1.2 })
      for (let i = 0; i < 9; i++) {
        const x = 78 + i * 55.5, base = y + 80 - ((i - 4) / 4) ** 2 * 17, arch = [[x - 17, base], ...p.oval(x, base - 34, 17, 17, 180, 360), [x + 17, base]]
        p.fill(arch); if (row === 1 && i === 6) p.glow(arch, 4); else p.hatch(arch, 66, 5, { o: .55 }); p.line(arch, { w: 1.3 })
      }
    }
    p.soft([[30, 160], [160, 118], [300, 104], [440, 118], [570, 160]], { w: 1.4 }); p.line([[36, 160], [36, 500]], { w: 1.4 }); p.line([[564, 160], [564, 500]], { w: 1.4 })
    for (let row = 0; row < 5; row++) for (let i = 0; i < 13; i++) p.soft([[50 + i * 40, 520 + row * 19], [52 + i * 40, 505 + row * 19], [80 + i * 40, 505 + row * 19], [82 + i * 40, 520 + row * 19]], { o: .45, w: 1.1, passes: 1 })
    p.fill([[0, 612], [600, 612], [600, 800], [0, 800]]); p.line([[0, 612], [600, 612]], { w: 1.8 })
    back(p, 300, 660, 124)
    return titled(p, 'La loge 12')
  },
  // Une nuit de canicule : le canal file vers une petite écluse, une seule lampe chez l'éclusier.
  ecluse() {
    const p = pencil(53)
    p.soft([[0, 300], [120, 290], [250, 298], [400, 288], [600, 296]], { w: 1.1, o: .45 })
    // Peupliers
    for (const [x, y, h] of [[60, 366, 150], [104, 360, 128], [140, 354, 108], [446, 352, 104], [486, 358, 130], [534, 366, 156]]) {
      const tree = p.curve([[x, y - h], [x + h * .1, y - h * .6], [x + h * .09, y - h * .18], [x, y - h * .1], [x - h * .09, y - h * .18], [x - h * .1, y - h * .6]], true)
      p.fill(tree); p.hatch(tree, 78, 5, { o: .5, w: 1.3 }); p.line([[x, y - h * .16], [x, y]], { w: 1.6 })
    }
    // Berges et eau
    p.soft([[250, 372], [180, 450], [84, 560], [0, 640]], { w: 1.8 }); p.soft([[350, 372], [368, 450], [388, 560], [412, 700]], { w: 1.8 })
    for (let i = 0; i < 17; i++) { const y = 400 + i * 14, half = 42 + (y - 372) * .5; for (let k = 0; k < 2; k++) { const x = 306 - (y - 372) * .3 + (p.r() - .5) * half * 1.1; p.soft([[x - half * .22, y], [x, y - 2], [x + half * .22, y + 1]], { w: 1.1, o: .38, passes: 1 }) } }
    // Portes de l'écluse et passerelle
    for (const s of [-1, 1]) { const m = (x) => 300 + s * x, gate = [[m(2), 340], [m(52), 326], [m(52), 374], [m(2), 390]]; p.solid(gate); p.hatch(gate, s > 0 ? 80 : 96, 6, { o: .5 }); p.line([[m(2), 330], [m(92), 306]], { w: 3 }) }
    p.line([[242, 316], [358, 316]], { w: 1.6 }); for (let i = 0; i < 7; i++) p.line([[246 + i * 18, 316], [246 + i * 18, 330]], { w: 1.1, passes: 1 })
    // Maison de l'éclusier
    p.solid(p.box(372, 288, 66, 54)); p.hatch(p.box(372, 288, 66, 54), 82, 7, { o: .3 })
    const roof = [[364, 288], [384, 258], [426, 258], [446, 288]]; p.solid(roof); p.hatch(roof, 12, 5, { o: .4 })
    const lit = p.box(384, 302, 14, 18); p.fill(lit); p.glow(lit, 4); p.line(p.shut(lit), { w: 1.5 }); p.solid(p.box(412, 306, 14, 36), { w: 1.3 }); p.hatch(p.box(412, 306, 14, 36), 88, 3)
    // Péniche à quai
    const hull = p.curve([[104, 566], [112, 604], [150, 616], [196, 596], [252, 492], [258, 456], [236, 458]]); p.fill(hull); p.line(p.shut(hull), { w: 2 }); p.hatch(hull, 62, 6, { o: .5 })
    const deck = [[104, 566], [236, 458], [258, 456], [180, 570]]; p.fill(deck); p.line(p.shut(deck), { w: 1.8 })
    const cabin = [[124, 556], [124, 520], [168, 520], [168, 562]], side = [[168, 562], [168, 520], [208, 476], [208, 520]]
    p.solid(cabin); p.solid(side); p.hatch(side, 80, 5, { o: .45 }); p.solid(p.box(137, 530, 18, 14), { w: 1.2 })
    // Le toit de la cabine déborde un peu, avec une épaisseur
    const top = [[118, 516], [171, 516], [214, 470], [174, 470]]
    p.solid([[118, 516], [171, 516], [171, 523], [118, 523]], { w: 1.5 }); p.solid([[171, 516], [214, 470], [214, 477], [171, 523]], { w: 1.5 })
    p.solid(top, { w: 1.8 }); p.hatch(top, 12, 6, { o: .4 })
    // Lune et derniers nuages de l'orage
    p.line(p.oval(188, 156, 24), { w: 1.5 })
    for (const [x, y, w] of [[250, 176, 120], [400, 130, 150], [480, 190, 100]]) for (let i = 0; i < 4; i++) p.soft([[x - w / 2 + i * 9, y + i * 7], [x, y - 7 + i * 7], [x + w / 2 - i * 11, y + i * 7]], { w: 1.2, o: .35 })
    p.soft([[560, 700], [500, 560], [440, 440], [396, 372]], { o: .4, w: 1.2 })
    for (const [x, y] of [[30, 690], [62, 676], [100, 694], [574, 600], [584, 640]]) for (let i = -3; i < 4; i++) p.soft([[x + i * 2, y], [x + i * 4, y - 24], [x + i * 7, y - 40 - p.r() * 12]], { w: 1.2, o: .6, passes: 1 })
    summer(p, 474, 668, 122)
    return titled(p, 'Le bief')
  },
}

/** Cheveux gris relevés en chignon, lunettes de soleil posées dessus. */
function relax(p) {
  const bun = p.oval(306, 134, 54, 36); p.fill(bun); p.line(bun, { w: 1.9 })
  for (let i = 0; i < 9; i++) p.soft([[258 + i * 4, 140 - i * 4], [306, 106 + i * 6], [354 - i * 3, 128 + i * 3]], { w: 1.3, o: .55, passes: 1 })
  for (const s of [-1, 1]) { const m = (x) => 298 + s * x, ear = p.curve([[m(89), 306], [m(105), 300], [m(107), 326], [m(99), 354], [m(86), 360]]); p.fill(ear); p.line(ear, { w: 1.7 }); p.line(p.oval(m(97), 366, 3.5), { w: 1.5, passes: 1 }) }
  const cap = p.curve([[206, 312], [208, 262], [232, 226], [270, 208], [312, 206], [352, 222], [380, 256], [390, 312], [402, 262], [390, 198], [350, 154], [298, 140], [246, 154], [206, 198], [194, 262]], true)
  p.fill(cap); p.soft([[196, 290], [198, 250], [212, 204], [248, 164], [298, 148], [348, 162], [386, 202], [400, 250], [402, 290]], { w: 1.8 })
  for (let i = 0; i < 40; i++) { const t = i / 39, a = Math.PI * (1.02 + t * .96); p.soft([[298 + Math.cos(a) * 93, 296 + Math.sin(a) * 90 + (Math.abs(t - .5) < .4 ? 0 : 6)], [299 + Math.cos(a) * 94, 246 + Math.sin(a) * 62], [302 + Math.cos(a) * 78, 206 + Math.sin(a) * 52], [308 + Math.cos(a) * 34, 156 + Math.sin(a) * 8]], { w: 1.4, o: .55, passes: 1, shake: 1.5 }) }
  p.hatch(cap, 82, 6, { o: .3, w: 1.2 })
  // Deux mèches échappées
  p.soft([[212, 270], [200, 312], [206, 356], [200, 388]], { w: 1.5, o: .7 }); p.soft([[386, 268], [396, 316], [391, 352]], { w: 1.5, o: .7 })
  for (const s of [-1, 1]) { const g = p.curve([[298 + s * 10, 206], [298 + s * 60, 200], [298 + s * 74, 218], [298 + s * 56, 242], [298 + s * 20, 238]], true); p.fill(g); p.line(g, { w: 2.3 }); p.hatch(g, 58, 4, { o: .75, w: 1.6 }) }
  p.soft([[288, 212], [298, 207], [308, 212]], { w: 2.2 })
}

/** Judith Bastiac, de face, calme ou souriante. Cinquante-cinq ans environ, cheveux gris courts, écharpe, manteau. */
function portrait(smile, warm = false) {
  const p = pencil(101)
  if (!warm) {
  const coat = p.curve([[60, 800], [78, 690], [130, 610], [214, 566], [300, 590], [390, 564], [474, 608], [528, 692], [546, 800]])
  p.line(coat, { w: 2.2 }); p.hatch([...coat], 74, 10, { o: .4, w: 1.5 }); p.hatch(coat.filter(([x]) => x > 318).concat([[318, 800]]), 50, 11, { o: .36, w: 1.4 })
  } else {
    shoulders(p, 200, 572, .1, 78); shirt(p, 562); p.move(24)
  }
  // Visage
  const face = p.curve([[208, 268], [206, 322], [213, 378], [231, 426], [262, 459], [300, 470], [338, 459], [367, 426], [383, 378], [389, 322], [386, 268], [350, 190], [240, 190]], true)
  const neck = [[250, 430], [248, 560], [352, 560], [350, 430]]; p.fill(neck); p.hatch(neck, 70, 7, { o: .5 })
  p.fill(face); p.soft([[208, 290], [208, 340], [215, 382], [233, 427], [264, 459], [300, 469], [337, 458], [366, 426], [381, 380], [388, 330], [388, 290]], { w: 2 })
  // Yeux : regard droit, à peine plissé
  for (const [x, side] of [[257, -1], [341, 1]]) {
    p.fill(p.oval(x + 1, 318, 8.5, 9), LEAD, .85); p.fill(p.oval(x + 4, 315, 2.4), PAPER)
    const lid = p.curve([[x - 25, 319], [x - 11, 311], [x + 11, 311], [x + 25, 319]])
    p.fill([...lid, [x + 25, 300], [x - 25, 300]]); p.line(lid, { w: 2.7 })
    p.soft([[x - 23, 309], [x, 301], [x + 23, 309]], { w: 1.1, o: .45 }); p.soft([[x - 20, 325], [x, 329], [x + 20, 325]], { w: 1.2, o: .55 })
    p.soft([[x - 16, 337], [x, 342], [x + 16, 337]], { w: .9, o: .32, passes: 1 })
    for (let k = 0; k < 3; k++) p.line([[x + side * 29, 316 + k * 4], [x + side * 38, 311 + k * 7]], { w: .9, o: .4, passes: 1 })
    // Sourcils en arc, détendus. Le droit un peu plus haut : elle attend, amusée.
    for (let k = 0; k < 17; k++) { const t = k / 16, out = side > 0 ? t : 1 - t, bx = x - 27 + t * 55, by = 293 - Math.sin(.35 + out * 2.5) * 8 - (side > 0 ? 4 : 0) + out * 3; p.line([[bx, by + 2.5], [bx + 7 * side, by - 2.5]], { w: 1.6, o: .6, passes: 1 }) }
  }
  // Nez, bouche, plis
  p.soft([[308, 316], [313, 346], [320, 370], [316, 381], [302, 385]], { w: 1.7 }); p.soft([[282, 370], [277, 378], [284, 384]], { w: 1.4 }); p.soft([[290, 384], [298, 388], [304, 385]], { w: 1.8 }); p.hatch([[310, 330], [318, 368], [326, 372], [318, 326]], 70, 5, { o: .4 })
  p.soft([[288, 447], [300, 450], [312, 446]], { w: 1, o: .4 })
  const cheek = p.curve([[388, 300], [386, 340], [378, 380], [362, 424], [334, 456], [340, 420], [358, 380], [364, 340]], true); p.hatch(cheek, 56, 9, { o: .3 })
  p.soft([[262, 250], [296, 246], [330, 251]], { w: .9, o: .35, passes: 1 })
  if (warm) relax(p)
  else {
  // Cheveux gris au menton, raie de côté
  const parting = (t) => [262 - t * 8, 200 - t * 58]
  const mop = p.curve([[262, 200], [310, 212], [360, 234], [382, 272], [386, 330], [384, 392], [402, 412], [426, 396], [434, 316], [424, 236], [388, 174], [326, 142], [256, 138], [204, 160], [172, 216], [162, 300], [168, 390], [190, 410], [210, 392], [206, 330], [208, 270], [226, 226]], true)
  p.fill(mop)
  for (let i = 0; i < 19; i++) { const t = i / 18; p.soft([parting(t), [226 - t * 26, 224 - t * 58], [208 - t * 38, 272 - t * 48], [205 - t * 42, 332 - t * 22], [208 - t * 40 + p.r() * 4, 380 + p.r() * 24 - t * 6]], { w: 1.4, o: .55, passes: 1, shake: 1.6 }) }
  for (let i = 0; i < 25; i++) { const t = i / 24; p.soft([parting(t), [314 + t * 12, 212 - t * 68], [362 + t * 32, 236 - t * 58], [383 + t * 44, 282 - t * 36], [387 + t * 46, 334 - t * 14], [386 + t * 40 + p.r() * 4, 382 + p.r() * 26 - t * 6]], { w: 1.4, o: .55, passes: 1, shake: 1.6 }) }
  // Col relevé et écharpe
  for (const s of [-1, 1]) { const m = (x) => 300 + s * x, c = [...p.curve([[m(158), 618], [m(150), 540], [m(132), 498], [m(112), 484]]), ...p.curve([[m(112), 484], [m(98), 540], [m(64), 600], [m(22), 650]]), ...p.curve([[m(22), 650], [m(60), 690], [m(84), 720]]), ...p.curve([[m(84), 720], [m(130), 670], [m(158), 618]])]; p.fill(c); p.line(p.shut(c), { w: 2 }); p.hatch(c, s > 0 ? 60 : 78, 8, { o: s > 0 ? .55 : .36 }) }
  const wrap = p.curve([[196, 520], [240, 500], [300, 512], [362, 498], [406, 518], [402, 570], [352, 600], [296, 606], [238, 598], [198, 572]], true)
  p.fill(wrap); p.line(wrap, { w: 2.1 })
  for (let i = 0; i < 6; i++) p.soft([[202, 530 + i * 8], [250, 520 + i * 13], [300, 528 + i * 13], [354, 518 + i * 13], [400, 530 + i * 7]], { w: 1.3, o: .5, passes: 1 })
  p.hatch(wrap.filter(([x]) => x > 312), 62, 8, { o: .42 })
  const tail = [[262, 598], [322, 602], [334, 742], [268, 746]]; p.fill(tail); p.line(p.shut(tail), { w: 2 }); for (let i = 0; i < 6; i++) { p.line([[270 + i * 11, 606], [274 + i * 11, 740]], { w: 1.1, o: .42, passes: 1 }); p.line([[270 + i * 12, 744], [268 + i * 12, 766]], { w: 1.5 }) }
  }
  // La bouche en dernier : tout le reste est le même trait pour trait d'un visage à l'autre.
  if (smile) {
    p.soft([[261, 408], [279, 414], [299, 417], [319, 413], [340, 405]], { w: 2.3 }); p.soft([[258, 403], [261, 409]], { w: 1.3, o: .7 }); p.soft([[340, 405], [345, 399]], { w: 1.4, o: .7 })
    p.soft([[264, 380], [250, 390], [245, 404]], { w: 1.1, o: .42 }); p.soft([[333, 379], [350, 389], [356, 402]], { w: 1.1, o: .42 })
  } else {
    p.soft([[265, 412], [281, 414], [299, 416], [317, 413], [336, 408]], { w: 2.2 }); p.soft([[336, 408], [341, 404]], { w: 1.3, o: .7 })
    p.soft([[262, 382], [252, 393], [248, 405]], { w: 1, o: .35 }); p.soft([[335, 381], [347, 391], [351, 403]], { w: 1, o: .38 });
  }
  p.soft([[274, 411], [290, 406], [299, 409], [308, 405], [326, 409]], { w: 1.1, o: .5 }); p.soft([[280, 426], [300, 431], [321, 425]], { w: 1.3, o: .6 })
  return p.svg()
}

/** Chaque enquête a son papier et sa mine. « Le bief » : craie sur nuit bleue en couverture, encre bleue à l'intérieur. */
export const NIGHT = ['#17303f', '#e8ecdf'], BLUE = ['#e3ecec', '#1b384a']
const on = (colors, draw) => Object.assign(() => { ink(...colors); try { return draw() } finally { ink() } }, { paper: colors[0] })

export const DRAWINGS = {
  ...Object.fromEntries(Object.entries({ loin: far }).flatMap(([k, set]) => Object.entries(set).map(([id, draw]) => [`${k}-${id}`, draw]))),
  bastiac: () => portrait(false),
  'bastiac-sourire': () => portrait(true),
  ...SUSPECTS,
  'bief-bastiac': on(BLUE, () => portrait(false, true)),
  'bief-bastiac-sourire': on(BLUE, () => portrait(true, true)),
  'loin-ecluse': on(NIGHT, far.ecluse),
  ...Object.fromEntries(Object.entries(ECLUSE).map(([id, draw]) => [id, on(BLUE, draw)])),
}
