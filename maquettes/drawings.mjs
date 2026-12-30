// SPDX-License-Identifier: GPL-3.0-or-later
// Les esquisses. Chaque dessin fait 600 × 800. Une seule lumière par couverture.
import { LEAD, PAPER, pencil } from './pencil.mjs'

const titled = (p, title, dark = false) => `${p.svg()}<g stroke="none" font-family="Gloock">`
  + `${dark ? `<rect x="36" y="38" width="150" height="42" fill="${PAPER}"/>` : ''}<text x="${dark ? 50 : 44}" y="66" font-size="21" letter-spacing="${dark ? 4 : 6}" fill="${LEAD}">BASTIAC</text></g><g stroke="none" fill="${LEAD}" font-family="Gloock"><text x="42" y="748" font-size="66">${title}</text></g>`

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
}

// ---- 2. De près : la nuit au crayon gras, une ouverture éclairée ----
const night = (p, hole) => {
  const wall = [...p.box(0, 0, 600, 664), [0, 0], hole[0], ...[...hole].reverse(), [0, 0]]
  p.hatch(wall, 62, 7, { w: 2, o: .62 }); p.hatch(wall, 112, 9, { w: 1.7, o: .5 }); p.hatch(wall, 20, 13, { w: 1.4, o: .35 })
}
const near = {
  manoir() {
    const p = pencil(19), frame = p.box(150, 150, 300, 400)
    night(p, frame)
    const pane = p.box(172, 172, 256, 356); p.fill(pane); p.glow(pane, 9)
    for (const s of [0, 1]) {
      const m = (x) => s ? 600 - x : x, drape = [...p.curve([[292, 172], [278, 250], [236, 330], [186, 384]].map(([x, y]) => [m(x), y])), ...p.curve([[186, 384], [204, 440], [212, 528]].map(([x, y]) => [m(x), y])), [m(172), 528], [m(172), 172]]
      p.fill(drape); p.hatch(drape, s ? 100 : 80, 7, { o: .5 }); p.line(p.shut(drape)); p.line([[m(172), 378], [m(192), 390]], { w: 3 })
    }
    // Quelqu'un, derrière le rideau. On ne voit pas qui.
    const who = p.curve([[262, 528], [264, 420], [286, 388], [288, 372], [276, 346], [284, 312], [304, 304], [322, 316], [326, 346], [314, 372], [318, 388], [342, 420], [346, 528]])
    p.hatch(who, 84, 5, { o: .6, w: 1.7 }); p.hatch(who, 50, 7, { o: .45, w: 1.4 })
    for (const x of [296, 304]) p.line([[x, 172], [x, 528]], { w: 2.2 })
    for (const y of [286, 294]) p.line([[172, y], [428, y]], { w: 2.2 })
    p.line(p.shut(frame), { w: 2.8 }); p.line(p.shut(pane), { w: 2 })
    const snow = p.curve([[126, 584], [122, 556], [170, 538], [240, 546], [310, 534], [390, 546], [450, 536], [478, 558], [474, 584]])
    p.solid(snow); p.line([[118, 584], [482, 584], [476, 606], [124, 606]].concat([[118, 584]]), { w: 2 })
    return titled(p, 'Le manoir', true)
  },
  ferry() {
    const p = pencil(23), out = p.oval(300, 360, 196)
    night(p, out)
    const glass = p.oval(300, 360, 148); p.fill(out); p.fill(glass); p.glow(glass, 9)
    p.hatch([...out, ...[...glass].reverse()], 30, 9, { o: .35 }); p.line(out, { w: 2.8 }); p.line(glass, { w: 2.4 }); p.line(p.oval(300, 360, 160), { w: 1.2 })
    for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4 + .4, o = p.oval(300 + Math.cos(t) * 178, 360 + Math.sin(t) * 178, 9); p.solid(o); p.hatch(o, 60, 4) }
    const who = p.curve([[204, 474], [222, 420], [274, 400], [280, 378], [262, 346], [272, 304], [304, 292], [334, 308], [340, 346], [326, 378], [332, 400], [382, 420], [398, 470], [352, 498], [300, 508], [250, 498]])
    p.hatch(who, 84, 5, { o: .6, w: 1.7 }); p.hatch(who, 50, 7, { o: .45 })
    for (const x of [130, 190, 420, 476]) p.soft([[x, 560 + p.r() * 20], [x + 3, 610], [x - 2, 650]], { o: .4, w: 3, color: PAPER })
    return titled(p, 'Le dernier ferry', true)
  },
  loge() {
    const p = pencil(29), arch = [[150, 440], ...p.oval(300, 290, 150, 150, 180, 360), [450, 440]]
    night(p, arch); p.fill(arch); p.glow(arch, 9)
    for (const s of [0, 1]) {
      const m = (x) => s ? 600 - x : x, drape = [...p.curve([[150, 440], [150, 290], [190, 188], [292, 141]].map(([x, y]) => [m(x), y])), ...p.curve([[292, 141], [276, 220], [228, 296], [166, 342]].map(([x, y]) => [m(x), y])), ...p.curve([[166, 342], [186, 390], [192, 440]].map(([x, y]) => [m(x), y]))]
      p.fill(drape); p.hatch(drape, s ? 108 : 72, 8, { o: .55 }); p.line(drape)
    }
    const who = p.curve([[222, 440], [238, 392], [280, 374], [284, 356], [268, 328], [278, 290], [304, 280], [330, 294], [336, 328], [320, 356], [324, 374], [366, 392], [380, 440]])
    p.hatch(who, 84, 5, { o: .6, w: 1.7 }); p.hatch(who, 50, 7, { o: .45 })
    p.line(arch, { w: 2.8 })
    const rail = [[110, 440], [490, 440], [476, 600], [124, 600]]; p.solid(rail, { w: 2.4 }); p.line([[106, 462], [494, 462]], { w: 2 })
    for (let i = 0; i < 6; i++) p.soft([[140 + i * 54, 490], [166 + i * 54, 540], [192 + i * 54, 490]], { w: 1.6 })
    p.hatch(rail, 80, 12, { o: .28 }); p.solid(p.oval(300, 566, 25)); p.fill(p.oval(300, 566, 22))
    return `${titled(p, 'La loge 12', true)}<text x="300" y="576" text-anchor="middle" font-family="Gloock" font-size="28" fill="${LEAD}" stroke="none">12</text>`
  },
}

// ---- 3. Le seuil : Bastiac de dos, dans l'ouverture ----
function threshold(p, hole, view) {
  p.fill(hole); view()
  p.hatch(p.box(0, 0, hole[0][0], 590), 84, 7, { w: 1.8, o: .6 }); p.hatch(p.box(0, 0, hole[0][0], 590), 48, 9, { w: 1.5, o: .42 })
  p.hatch(p.box(hole[1][0], 0, 600 - hole[1][0], 590), 96, 7, { w: 1.8, o: .6 }); p.hatch(p.box(hole[1][0], 0, 600 - hole[1][0], 590), 132, 9, { w: 1.5, o: .42 })
  p.hatch(p.box(hole[0][0], 0, hole[1][0] - hole[0][0], hole[0][1]), 90, 7, { w: 1.8, o: .6 }); p.hatch(p.box(hole[0][0], 0, hole[1][0] - hole[0][0], hole[0][1]), 48, 9, { w: 1.5, o: .42 })
  const [l, rr] = [hole[0][0], hole[1][0]]
  p.line([[0, 590], [l, 590]], { w: 1.8 }); p.line([[rr, 590], [600, 590]], { w: 1.8 }); p.line(p.shut(hole), { w: 2.8 })
  const floor = [[l, 590], [rr, 590], [rr + 95, 680], [l - 95, 680]]
  p.fill(floor, '#e9a63a', .22); p.hatch(floor, 98, 12, { color: '#c98220', o: .3 })
  for (const s of [-1, 1]) { const e = s < 0 ? l : rr; p.hatch([[e, 590], [s < 0 ? 0 : 600, 590], [s < 0 ? 0 : 600, 680], [e + s * 95, 680]], 4, 7, { o: .5, w: 1.5 }) }
  back(p, (l + rr) / 2 + 12, 612, 372)
  const shade = [[(l + rr) / 2 - 28, 614], [(l + rr) / 2 + 54, 614], [(l + rr) / 2 + 92, 680], [(l + rr) / 2 - 46, 680]]; p.hatch(shade, 80, 5, { o: .5 })
}
const door = {
  manoir() {
    const p = pencil(37), hole = p.box(166, 130, 268, 460)
    threshold(p, hole, () => {
      p.soft([[170, 432], [250, 418], [340, 426], [430, 412]], { o: .6 }); for (const [x, h] of [[196, 96], [226, 130], [392, 116], [418, 84]]) fir(p, x, 430, h)
      for (let i = 0; i < 46; i++) { const o = p.oval(176 + p.r() * 248, 142 + p.r() * 430, 1.2 + p.r() * 2); p.line(o, { w: 1, passes: 1, o: .5, shake: .3 }) }
    })
    p.line([[154, 118], [446, 118], [446, 590]], { w: 1.8 }); p.line([[154, 118], [154, 590]], { w: 1.8 })
    return titled(p, 'Le manoir', true)
  },
  ferry() {
    const p = pencil(43), hole = p.box(166, 130, 268, 460)
    threshold(p, hole, () => {
      p.line([[168, 392], [432, 392]], { o: .6 }); for (let i = 0; i < 44; i++) { const [x, y] = [172 + p.r() * 222, 400 + p.r() * 180]; p.soft([[x, y], [x + 16, y - 3], [x + 32, y]], { o: .45, w: 1.1, passes: 1 }) }
      p.line([[168, 470], [432, 470]], { w: 2.4 }); p.line([[168, 520], [432, 520]], { w: 1.8 }); for (const x of [196, 262, 338, 404]) p.line([[x, 470], [x, 588]], { w: 2 })
      const buoy = p.oval(386, 500, 30); p.solid(buoy); p.solid(p.oval(386, 500, 16))
    })
    for (const y of [160, 280, 430, 560]) for (const x of [146, 454]) p.solid(p.oval(x, y, 6))
    return titled(p, 'Le dernier ferry', true)
  },
  loge() {
    const p = pencil(47), hole = p.box(166, 130, 268, 460)
    threshold(p, hole, () => {
      for (let row = 0; row < 3; row++) { const y = 210 + row * 84; p.line([[168, y + 8], [432, y + 8]], { o: .7 }); p.line([[168, y + 22], [432, y + 22]], { o: .5 }); for (let i = 0; i < 6; i++) { const x = 190 + i * 44, a = [[x - 13, y + 8], ...p.oval(x, y - 20, 13, 13, 180, 360), [x + 13, y + 8]]; p.hatch(a, 66, 5, { o: .45 }); p.line(a, { w: 1.2 }) } }
    })
    for (const s of [0, 1]) for (let i = 0; i < 5; i++) { const x = s ? 440 + i * 32 : 160 - i * 32; p.soft([[x, 0], [x + 5, 200], [x - 5, 400], [x, 590]], { w: 2.4 }) }
    return titled(p, 'La loge 12', true)
  },
}

/** Judith Bastiac, de face. Cinquante-cinq ans environ, cheveux gris courts, écharpe, manteau. */
function portrait() {
  const p = pencil(101)
  const coat = p.curve([[60, 800], [78, 690], [130, 610], [214, 566], [300, 590], [390, 564], [474, 608], [528, 692], [546, 800]])
  p.line(coat, { w: 2.2 }); p.hatch([...coat], 74, 10, { o: .4, w: 1.5 }); p.hatch(coat.filter(([x]) => x > 318).concat([[318, 800]]), 50, 11, { o: .36, w: 1.4 })
  // Visage
  const face = p.curve([[208, 268], [206, 322], [214, 376], [234, 424], [264, 458], [300, 470], [336, 458], [364, 424], [382, 376], [389, 322], [386, 268], [350, 190], [240, 190]], true)
  const neck = [[250, 430], [248, 560], [352, 560], [350, 430]]; p.fill(neck); p.hatch(neck, 70, 7, { o: .5 })
  p.fill(face); p.soft([[208, 290], [208, 340], [216, 382], [236, 426], [266, 458], [300, 469], [336, 457], [363, 424], [380, 378], [388, 330], [388, 290]], { w: 2 })
  // Yeux : paupières lourdes, regard droit
  for (const [x, side] of [[257, -1], [341, 1]]) {
    p.fill(p.oval(x + 1, 319, 8, 8.5), LEAD, .85); p.fill(p.oval(x + 4, 318, 1.8), PAPER)
    const lid = p.curve([[x - 25, 318], [x - 10, 313], [x + 10, 313], [x + 25, 318]])
    p.fill([...lid, [x + 25, 300], [x - 25, 300]]); p.line(lid, { w: 2.7 })
    p.soft([[x - 24, 309], [x - 3, 302], [x + 23, 308]], { w: 1.2, o: .55 }); p.soft([[x - 17, 327], [x, 330], [x + 17, 326]], { w: 1.1, o: .5 })
    p.soft([[x - 20, 338], [x - 2, 346], [x + 18, 340]], { w: 1, o: .5, passes: 1 }); p.soft([[x - 15, 343], [x, 350], [x + 13, 345]], { w: .9, o: .32, passes: 1 })
    for (let k = 0; k < 3; k++) p.line([[x + side * 28, 317 + k * 4], [x + side * 36, 315 + k * 7]], { w: .9, o: .4, passes: 1 })
    // Le sourcil droit un peu plus haut : elle attend mieux.
    for (let k = 0; k < 17; k++) { const t = k / 16, out = side > 0 ? t : 1 - t, bx = x - 27 + t * 55, by = 297 - Math.sin(out * 2.5) * 7 - (side > 0 ? 6 : 0) + (1 - out) * 3; p.line([[bx, by + 2.5], [bx + 7 * side, by - 2.5]], { w: 1.8, o: .7, passes: 1 }) }
  }
  p.soft([[290, 296], [288, 304]], { w: 1.1, o: .5 }); p.soft([[304, 294], [306, 303]], { w: 1.1, o: .5 })
  // Nez, bouche, plis
  p.soft([[308, 316], [313, 346], [320, 370], [316, 381], [302, 385]], { w: 1.7 }); p.soft([[282, 370], [277, 378], [284, 384]], { w: 1.4 }); p.soft([[290, 384], [298, 388], [304, 385]], { w: 1.8 }); p.hatch([[310, 330], [318, 368], [326, 372], [318, 326]], 70, 5, { o: .4 })
  p.soft([[264, 415], [282, 414], [299, 416], [316, 413], [337, 411]], { w: 2.4 }); p.soft([[337, 411], [342, 408]], { w: 1.5 })
  p.soft([[274, 412], [290, 406], [298, 409], [307, 405], [324, 410]], { w: 1.1, o: .5 }); p.soft([[280, 427], [299, 431], [320, 426]], { w: 1.3, o: .6 })
  p.soft([[268, 380], [254, 396], [248, 412]], { w: 1.2, o: .55 }); p.soft([[330, 380], [345, 396], [351, 411]], { w: 1.2, o: .55 }); p.soft([[288, 447], [300, 450], [312, 446]], { w: 1, o: .4 })
  const cheek = p.curve([[388, 300], [386, 340], [378, 380], [362, 424], [334, 456], [340, 420], [358, 380], [364, 340]], true); p.hatch(cheek, 56, 7, { o: .42 })
  p.soft([[262, 250], [296, 246], [330, 251]], { w: .9, o: .35, passes: 1 }); p.soft([[268, 262], [298, 258], [326, 263]], { w: .9, o: .3, passes: 1 })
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
  return p.svg()
}

export const DRAWINGS = {
  ...Object.fromEntries(Object.entries({ loin: far, pres: near, seuil: door }).flatMap(([k, set]) => Object.entries(set).map(([id, draw]) => [`${k}-${id}`, draw]))),
  bastiac: portrait,
}
