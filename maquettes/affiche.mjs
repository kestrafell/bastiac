// SPDX-License-Identifier: GPL-3.0-or-later
// « L'heure de trop » : une affiche de voyage des années 30. Des aplats, une règle, un compas. Ni crayon, ni dégradé doux.

const n = (x) => Number(x.toFixed(1))
const P = (...points) => `M${points.map((p) => p.map(n).join(' ')).join('L')}Z`
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`
const line = (d, color, w, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${more}/>`
const circle = (x, y, r, fill, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`
const C = { black: '#17130f', night: '#14283a', blue: '#2a5268', red: '#c8351d', dark: '#7f1d12', gold: '#e0a83a', cream: '#f6e9cc', sand: '#e2c795' }
/** Le grain d'une pierre lithographique. */
const defs = `<defs><filter id="pierre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .04  0 0 0 5 -3.1"/></filter></defs>`
const grain = (w, h) => `<rect width="${w}" height="${h}" filter="url(#pierre)" opacity=".13"/>`

// ---------- Visages, 400 × 400 ----------

/** Une moitié claire, une moitié d'ombre, la même coupe pour tous : un portrait ne doit accuser personne. */
function face(o) {
  const X = (dx) => 200 + dx
  const { w, jaw, chin, skin: [light, shade], ink = C.black } = o
  const side = (s) => `M200 84C${X(s * w * .72)} 84 ${X(s * w)} 118 ${X(s * w)} 170L${X(s * w * .97)} 226L${X(s * jaw)} 276L${X(s * jaw * .42)} ${chin}L200 ${chin}Z`
  const eye = (s) => {
    const x = X(s * o.eyes), y = 194
    return path(`M${x - 20} ${y}Q${x} ${y - 17} ${x + 20} ${y}Q${x} ${y + 9} ${x - 20} ${y}Z`, C.cream) + circle(x, y - 2, 7.6, ink) + circle(x + 2.6, y - 4.6, 2, C.cream)
      + path(`M${x - 23} ${y + 1}Q${x} ${y - 21} ${x + 23} ${y + 1}Q${x} ${y - 13} ${x - 23} ${y + 1}Z`, ink)
      + line(`M${X(s * (o.eyes - 21))} ${171 + (o.brow ?? 0)}Q${X(s * (o.eyes + 2))} ${157 - (o.arch ?? 0)} ${X(s * (o.eyes + 27))} ${173}`, o.brows ?? ink, o.thick ?? 5)
  }
  const m = o.lips, up = o.smile ? 7 : 0
  return `${o.back?.(X) ?? ''}
    ${path(P([X(-o.neck), 250], [X(-o.neck), 352], [X(0), 384], [X(o.neck), 352], [X(o.neck), 250]), shade)}
    ${path(P([X(-o.neck), 300], [X(-o.neck), 352], [X(0), 384], [X(0), chin + 8]), light)}
    ${o.clothes(X)}
    ${o.ears === false ? '' : circle(X(-w - 2), 202, 13, light) + circle(X(w + 2), 202, 13, shade)}
    ${path(side(-1), light)}${path(side(1), shade)}
    ${path(P([X(0), 176], [X(-o.nose), 246], [X(0), 252]), shade)}${path(P([X(0), 176], [X(0), 252], [X(o.nose), 246]), light, 'opacity=".55"')}
    ${o.beard?.(X) ?? ''}
    ${eye(-1)}${eye(1)}
    ${path(`M${X(-m)} ${278 - up}L${X(-7)} ${270}L200 ${274}L${X(7)} ${270}L${X(m)} ${278 - up}Q200 ${284 + up * .3} ${X(-m)} ${278 - up}Z`, o.mouth[1])}
    ${path(`M${X(-m)} ${278 - up}Q200 ${283 + up * .3} ${X(m)} ${278 - up}Q200 ${298 + up * .6} ${X(-m)} ${278 - up}Z`, o.mouth[0])}
    ${o.front?.(X) ?? ''}`
}
const portrait = (o) => `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">${defs}<rect width="400" height="400" fill="${C.sand}"/>
  ${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 9 + 1), b = a + Math.PI / 18; return path(P([200, 420], [200 + Math.cos(a) * 640, 420 + Math.sin(a) * 640], [200 + Math.cos(b) * 640, 420 + Math.sin(b) * 640]), C.gold, 'opacity=".5"') }).join('')}
  <g transform="translate(0 12)">${face(o)}</g>${grain(400, 400)}</svg>`

const SKIN = { pale: ['#f7dcb8', '#dca27a'], warm: ['#eec394', '#c98a5c'], rose: ['#f3c7a4', '#d48a6c'] }
const bust = (a, b, w = 142, y = 350) => (X) => path(P([X(-46), y - 18], [X(-w), y + 14], [X(-w - 26), 420], [X(0), 420], [X(0), y + 32]), a) + path(P([X(46), y - 18], [X(w), y + 14], [X(w + 26), 420], [X(0), 420], [X(0), y + 32]), b)
const lapels = (a, b, y = 330) => (X) => path(P([X(-44), y], [X(-74), y + 22], [X(-46), y + 40], [X(-8), 420], [X(0), 400], [X(0), y + 46]), a) + path(P([X(44), y], [X(74), y + 22], [X(46), y + 40], [X(8), 420], [X(0), 400], [X(0), y + 46]), b)
const shirt = (X) => path(P([X(-46), 330], [X(0), 420], [X(46), 330], [X(0), 380]), C.cream)
const bow = (color) => (X) => path(P([X(0), 380], [X(-34), 362], [X(-34), 398]), color) + path(P([X(0), 380], [X(34), 362], [X(34), 398]), color) + `<rect x="${X(-7)}" y="371" width="14" height="18" fill="${C.cream}"/>`
const all = (...list) => (X) => list.map((f) => f(X)).join('')

const PEOPLE = {
  irma: { w: 72, jaw: 50, chin: 324, neck: 28, eyes: 34, skin: SKIN.pale, nose: 15, lips: 24, mouth: ['#c8351d', '#8f2114'], arch: 7, thick: 3.4, ears: false,
    back: (X) => path(`M${X(-60)} 100Q${X(-120)} 150 ${X(-98)} 250L${X(98)} 250Q${X(120)} 150 ${X(60)} 100Z`, '#5f5a58'),
    clothes: all(bust('#4b2a4a', '#2c1830', 134, 366), (X) => Array.from({ length: 11 }, (_, i) => { const t = (i - 5) / 5; return circle(X(t * 58), 372 - Math.abs(t) ** 1.7 * 42 + 14, 6.4, i < 5 ? C.cream : C.sand) }).join('')),
    front: (X) => path(`M${X(0)} 70C${X(-70)} 66 ${X(-104)} 118 ${X(-94)} 196Q${X(-88)} 226 ${X(-72)} 236Q${X(-80)} 176 ${X(-44)} 146Q${X(-20)} 128 ${X(0)} 124Z`, '#d9d2c4') + path(`M${X(0)} 70C${X(70)} 66 ${X(104)} 118 ${X(94)} 196Q${X(88)} 226 ${X(72)} 236Q${X(80)} 176 ${X(44)} 146Q${X(20)} 128 ${X(0)} 124Z`, '#96908a')
      + line(`M${X(-84)} 170Q${X(-66)} 116 ${X(0)} 96M${X(84)} 170Q${X(66)} 116 ${X(0)} 96`, '#5f5a58', 3) + path(P([X(-74), 238], [X(-82), 262], [X(-74), 286], [X(-66), 262]), C.gold) + path(P([X(74), 238], [X(82), 262], [X(74), 286], [X(66), 262]), C.gold) },
  lucien: { w: 70, jaw: 52, chin: 326, neck: 32, eyes: 34, skin: SKIN.warm, nose: 16, lips: 24, mouth: ['#a8553f', '#7d3a2c'], thick: 5,
    clothes: all(bust(C.black, '#2e2822'), shirt, lapels('#3a332c', '#4a4138'), bow(C.black)),
    beard: (X) => path(P([X(0), 257], [X(-25), 265], [X(0), 263]), C.black) + path(P([X(0), 257], [X(25), 265], [X(0), 263]), C.black),
    front: (X) => path(`M${X(-73)} 178L${X(-76)} 130C${X(-70)} 78 ${X(-20)} 66 ${X(14)} 68C${X(60)} 72 ${X(80)} 104 ${X(76)} 178L${X(66)} 140L${X(30)} 112L${X(-58)} 128Z`, C.black) + line(`M${X(-62)} 114Q${X(-24)} 84 ${X(34)} 84M${X(-52)} 122Q${X(-14)} 98 ${X(44)} 100`, '#5b5148', 4) },
  nora: { w: 68, jaw: 46, chin: 324, neck: 27, eyes: 33, skin: SKIN.pale, nose: 14, lips: 22, mouth: ['#b8412a', '#84281a'], thick: 5, arch: 1, ears: false,
    back: (X) => path(`M${X(-70)} 100L${X(-92)} 262L${X(92)} 262L${X(70)} 100Z`, '#4a2416'),
    clothes: all(bust('#2f6a5c', '#1c443c', 132), (X) => path(P([X(-36), 322], [X(-50), 352], [X(0), 392], [X(50), 352], [X(36), 322], [X(0), 366]), C.cream)),
    front: (X) => path(`M${X(0)} 68C${X(-66)} 66 ${X(-92)} 110 ${X(-90)} 180L${X(-94)} 262L${X(-64)} 246L${X(-66)} 176L${X(-60)} 160L0 0L${X(-60)} 160L${X(0)} 160Z`.replace('L0 0', ''), '#8a4526') + path(`M${X(0)} 68C${X(66)} 66 ${X(92)} 110 ${X(90)} 180L${X(94)} 262L${X(64)} 246L${X(66)} 176L${X(60)} 160L${X(0)} 160Z`, '#5e2c18')
      + [-34, -12, 12, 34].map((d) => line(`M${X(d * .5)} 84L${X(d)} 158`, '#4a2416', 2)).join('') },
  ada: { w: 70, jaw: 52, chin: 322, neck: 29, eyes: 34, skin: SKIN.warm, nose: 15, lips: 24, mouth: ['#b04a34', '#7f3022'], thick: 5.4, ears: true,
    clothes: all(bust('#b58a4a', '#86602e', 140), lapels('#cfa662', '#a67c40'), (X) => path(P([X(-40), 330], [X(0), 364], [X(40), 330], [X(26), 384], [X(-26), 384]), C.red) + line(`M${X(-60)} 342L${X(-28)} 420M${X(60)} 342L${X(28)} 420`, C.black, 7)),
    front: (X) => path(`M${X(-76)} 196Q${X(-104)} 160 ${X(-84)} 116Q${X(-50)} 64 ${X(0)} 70L${X(0)} 136Q${X(-48)} 134 ${X(-62)} 160Z`, '#2a211c') + path(`M${X(76)} 196Q${X(104)} 160 ${X(84)} 116Q${X(50)} 64 ${X(0)} 70L${X(0)} 136Q${X(48)} 134 ${X(62)} 160Z`, C.black)
      + [-70, -44, -16, 14, 42, 68].map((d, i) => circle(X(d), 104 - Math.cos(d / 50) * 24, 23, i < 3 ? '#3d3029' : '#241c17')).join('') },
  gaspard: { w: 82, jaw: 68, chin: 330, neck: 44, eyes: 36, skin: SKIN.rose, nose: 21, lips: 22, mouth: ['#a4503c', '#7b372a'], brows: '#4b3a2c', thick: 7,
    clothes: all(bust(C.cream, '#c9bea6', 156), (X) => path(P([X(-50), 328], [X(-30), 374], [X(0), 390], [X(30), 374], [X(50), 328], [X(0), 366]), C.red) + [0, 1].map((i) => circle(X(-52), 392 + i * 26, 5, C.black) + circle(X(52), 392 + i * 26, 5, C.black)).join('')),
    beard: (X) => path(`M200 254Q${X(-40)} 250 ${X(-52)} 270Q${X(-24)} 276 200 266Z`, '#6b5340') + path(`M200 254Q${X(40)} 250 ${X(52)} 270Q${X(24)} 276 200 266Z`, '#4b3a2c'),
    front: (X) => path(P([X(-84), 186], [X(-86), 134], [X(-72), 130], [X(-74), 180]), '#6b5340') + path(P([X(84), 186], [X(86), 134], [X(72), 130], [X(74), 180]), '#4b3a2c')
      + path(P([X(-84), 140], [X(-78), 30], [X(0), 22], [X(0), 146]), '#fff8e6') + path(P([X(84), 140], [X(78), 30], [X(0), 22], [X(0), 146]), '#cfc4ab') + [-52, -26, 26, 52].map((d) => line(`M${X(d)} 34L${X(d * 1.06)} 108`, '#b3a88f', 3)).join('') + line(`M${X(-84)} 114L${X(84)} 114`, '#b3a88f', 3) },
}

/** Judith Bastiac, version 1937 : carré noir, chapeau cloche et manteau rouge. */
const judith = (smile) => ({ w: 69, jaw: 48, chin: 322, neck: 28, eyes: 34, skin: SKIN.pale, nose: 14, lips: 25, mouth: ['#d33a20', '#97210f'], arch: 5, thick: 4, ears: false, smile,
  back: (X) => path(P([X(-74), 150], [X(-90), 268], [X(90), 268], [X(74), 150]), C.black),
  clothes: all(bust(C.red, C.dark, 150), (X) => path(P([X(-38), 312], [X(-96), 330], [X(-78), 392], [X(0), 420], [X(0), 382]), '#2c251f') + path(P([X(38), 312], [X(96), 330], [X(78), 392], [X(0), 420], [X(0), 382]), C.black)),
  front: (X) => path(P([X(-64), 150], [X(-86), 178], [X(-92), 268], [X(-46), 244], [X(-64), 214]), '#2c251f') + path(P([X(64), 150], [X(86), 178], [X(92), 268], [X(46), 244], [X(64), 214]), C.black)
    + path(`M200 46C${X(-78)} 46 ${X(-98)} 104 ${X(-96)} 170Q${X(-50)} 142 200 150Z`, C.red) + path(`M200 46C${X(78)} 46 ${X(98)} 104 ${X(96)} 170Q${X(50)} 142 200 150Z`, C.dark)
    + path(`M${X(-97)} 136Q${X(-50)} 112 200 118L200 150Q${X(-50)} 142 ${X(-96)} 170Z`, '#2c251f') + path(`M${X(97)} 136Q${X(50)} 112 200 118L200 150Q${X(50)} 142 ${X(96)} 170Z`, C.black)
    + path(P([X(48), 128], [X(66), 92], [X(84), 134], [X(66), 158]), C.gold) })

// ---------- Couverture, 600 × 800 ----------

/** Deux horloges qui se touchent, comme à la gare de Bâle. Il y a une heure entre elles. */
function clock(cx, cy, hub, hours, minutes, name) {
  const turn = (h, r) => [cx + Math.sin(h * Math.PI / 6) * r, cy - Math.cos(h * Math.PI / 6) * r]
  const hand = (h, r, w, color) => { const [x, y] = turn(h, r), [a, b] = turn(h + 3, w), [c, d] = turn(h - 3, w), [e, f] = turn(h + 6, 18); return path(P([a, b], [x, y], [c, d], [e, f]), color) }
  return circle(cx, cy, hub + 20, C.black) + path(`M${cx} ${cy - hub - 20}A${hub + 20} ${hub + 20} 0 0 1 ${cx} ${cy + hub + 20}Z`, '#2e2822') + circle(cx, cy, hub + 9, C.gold)
    + circle(cx, cy, hub, C.cream) + path(`M${cx} ${cy - hub}A${hub} ${hub} 0 0 1 ${cx} ${cy + hub}Z`, C.sand)
    + Array.from({ length: 12 }, (_, i) => { const [a, b] = turn(i, hub - 6), [c, d] = turn(i, hub - (i % 3 ? 18 : 28)); return line(`M${n(a)} ${n(b)}L${n(c)} ${n(d)}`, C.black, i % 3 ? 3 : 8) }).join('')
    + hand(hours + minutes / 60, hub * .6, 15, C.red) + hand(minutes / 5, hub * .86, 4, C.black) + circle(cx, cy, 10, C.black) + circle(cx, cy, 4, C.gold)
    + `<rect x="${cx - 52}" y="${cy + hub + 26}" width="104" height="30" fill="${C.black}"/><text x="${cx + 2}" y="${cy + hub + 47}" text-anchor="middle" font-family="Texte" font-weight="600" font-size="17" letter-spacing="4" fill="${C.cream}">${name}</text>`
}

function cover() {
  const peak = (x, y, w, light, shade, snow) => path(P([x - w, 470], [x, y], [x, 470]), light) + path(P([x, y], [x + w * .9, 470], [x, 470]), shade)
    + path(P([x, y], [x - w * .24, y + (470 - y) * .24], [x - w * .13, y + (470 - y) * .2], [x - w * .06, y + (470 - y) * .32], [x, y + (470 - y) * .22]), snow) + path(P([x, y], [x, y + (470 - y) * .22], [x + w * .07, y + (470 - y) * .3], [x + w * .13, y + (470 - y) * .18], [x + w * .22, y + (470 - y) * .245]), C.sand)
  const window = (x) => `<rect x="${x}" y="488" width="34" height="58" fill="#ffe9a8"/>` + line(`M${x + 17} 488V546M${x} 512H${x + 34}`, C.dark, 4)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">${defs}
    <rect width="600" height="800" fill="${C.night}"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (1 + i / 12), b = a + Math.PI / 24; return path(P([300, 470], [300 + Math.cos(a) * 760, 470 + Math.sin(a) * 760], [300 + Math.cos(b) * 760, 470 + Math.sin(b) * 760]), C.blue, 'opacity=".5"') }).join('')}
    ${peak(120, 128, 210, '#4d7484', '#2f5464', C.cream)}${peak(500, 150, 220, '#46697a', '#294b5c', C.cream)}${peak(310, 84, 250, '#638997', '#3a6072', C.cream)}
    ${path(P([0, 440], [600, 440], [600, 640], [0, 640]), '#33473f')}
    ${path(P([40, 462], [560, 462], [560, 584], [40, 584]), C.red)}${path(P([300, 462], [560, 462], [560, 584], [300, 584]), C.dark)}
    ${[62, 118, 174, 392, 448, 504].map(window).join('')}<rect x="254" y="482" width="92" height="102" fill="#ffe9a8"/>
    ${path(P([12, 470], [44, 428], [556, 428], [588, 470]), C.black)}${path(P([300, 428], [556, 428], [588, 470], [300, 470]), '#2e2822')}
    ${path(P([0, 584], [600, 584], [600, 640], [0, 640]), C.black)}${path(P([254, 584], [346, 584], [392, 640], [208, 640]), '#ffe9a8', 'opacity=".45"')}<rect y="584" width="600" height="6" fill="${C.gold}"/>
    ${clock(177, 290, 98, 2, 10, 'TRAIN')}${clock(423, 290, 98, 3, 10, 'GARE')}
    ${path(P([286, 262], [314, 262], [314, 318], [286, 318]), C.gold)}${line('M300 318V430', C.black, 12)}
    ${(() => { // Bastiac, de dos, sous les horloges
      const x = 300, y = 630
      return path(P([x - 11, y - 34], [x - 13, y], [x - 3, y], [x - 1, y - 34]), C.black) + path(P([x + 11, y - 34], [x + 13, y], [x + 3, y], [x + 1, y - 34]), C.black)
        + path(P([x - 18, y - 118], [x - 29, y - 102], [x - 34, y - 56], [x - 27, y - 54], [x - 34, y - 26], [x, y - 22], [x, y - 118]), C.red) + path(P([x + 18, y - 118], [x + 29, y - 102], [x + 34, y - 56], [x + 27, y - 54], [x + 34, y - 26], [x, y - 22], [x, y - 118]), C.dark)
        + path(P([x - 20, y - 120], [x - 24, y - 106], [x + 24, y - 106], [x + 20, y - 120]), C.black) + path(P([x - 16, y - 138], [x - 18, y - 118], [x + 18, y - 118], [x + 16, y - 138]), C.black)
        + path(`M${x - 20} ${y - 132}C${x - 20} ${y - 162} ${x + 20} ${y - 162} ${x + 20} ${y - 132}Z`, C.red) + path(`M${x} ${y - 154}C${x + 14} ${y - 154} ${x + 20} ${y - 147} ${x + 20} ${y - 132}L${x} ${y - 132}Z`, C.dark) + `<rect x="${x - 21}" y="${y - 138}" width="42" height="6" fill="${C.black}"/>`
        + `<rect x="${x + 32}" y="${y - 50}" width="26" height="20" fill="${C.gold}"/>` + line(`M${x + 39} ${y - 50}V${y - 57}H${x + 51}V${y - 50}`, C.black, 3) })()}
    <rect y="640" width="600" height="160" fill="${C.cream}"/><rect y="640" width="600" height="7" fill="${C.red}"/><rect y="651" width="600" height="2.5" fill="${C.black}"/>
    <text x="300" y="724" text-anchor="middle" font-family="Titre" font-size="62" textLength="540" lengthAdjust="spacingAndGlyphs" fill="${C.black}">L’HEURE DE TROP</text>
    <text x="300" y="764" text-anchor="middle" font-family="Texte" font-weight="600" font-size="17" letter-spacing="4.4" fill="${C.dark}">VALLORBE · PARIS – VENISE · 1937</text>
    <text x="300" y="58" text-anchor="middle" font-family="Titre" font-size="30" letter-spacing="3" fill="${C.cream}">BASTIAC</text>
    ${grain(600, 800)}<rect x="9" y="9" width="582" height="782" fill="none" stroke="${C.gold}" stroke-width="3"/></svg>`
}

/** Chaque image, sa taille et son dessin. */
export const AFFICHE = {
  couverture: { width: 600, height: 800, out: 900, draw: cover },
  ...Object.fromEntries(Object.entries({ ...PEOPLE, bastiac: judith(false), 'bastiac-sourire': judith(true) }).map(([id, o]) => [id, { width: 400, height: 400, out: 240, draw: () => portrait(o) }])),
}
