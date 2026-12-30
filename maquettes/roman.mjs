// SPDX-License-Identifier: GPL-3.0-or-later
// « Le bief » : un poche policier des années 90. Aérographe, aplats, contre-jour. Aucun trait de crayon.

const n = (x) => Number(x.toFixed(1))
/** Une forme souple et fermée qui passe par tous les points. */
export function blob(points, closed = true) {
  const at = (i) => closed ? points[(i + points.length) % points.length] : points[Math.max(0, Math.min(points.length - 1, i))]
  let d = `M${points[0].map(n).join(' ')}`
  for (let i = 0; i < points.length - (closed ? 0 : 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c].map(n).join(' ')}`
  }
  return d + (closed ? 'Z' : '')
}
const poly = (points) => `M${points.map((p) => p.map(n).join(' ')).join('L')}Z`
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`
const stroke = (d, color, w, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${more}/>`

// ---------- Visages, 400 × 400 ----------

/** Même lumière, même cadre, même calme pour tous : un portrait ne doit accuser personne. */
function face(o) {
  const X = (dx) => 200 + dx
  const { w, jaw, chin, skin, hair } = o
  const [light, mid, dark] = skin
  const half = [[w * .62, 96], [w * .95, 142], [w, 192], [w * .93, 240], [jaw, 280], [jaw * .48, chin - 6]]
  const outline = blob([[X(0), 82], ...half.map(([x, y]) => [X(x), y]), [X(0), chin], ...half.toReversed().map(([x, y]) => [X(-x), y])])
  const eye = (s) => {
    const x = X(s * o.eyes), y = 194, open = o.open ?? 7
    const shape = blob([[x - 19, y + 1], [x - 8, y - open], [x + 8, y - open], [x + 19, y + 1], [x + 7, y + 6], [x - 7, y + 6]])
    return `${path(blob([[x - 27, y - 4], [x, y - 17], [x + 27, y - 4], [x + 18, y + 10], [x - 18, y + 10]]), dark, 'opacity=".5" filter="url(#b3)"')}
      <clipPath id="e${s}"><path d="${shape}"/></clipPath>${path(shape, '#efe6d6')}
      <g clip-path="url(#e${s})"><circle cx="${x}" cy="${y - 1}" r="8.4" fill="${o.iris}"/><circle cx="${x}" cy="${y - 1}" r="4" fill="#120d10"/><circle cx="${x - 3}" cy="${y - 4}" r="2" fill="#fff"/><path d="M${x - 22} ${y - open - 3}h44v5h-44z" fill="#1a1016" opacity=".45"/></g>
      ${stroke(blob([[x - 20, y + 1], [x - 8, y - open], [x + 8, y - open], [x + 20, y + 1]], false), '#1a1016', o.lash ?? 3)}
      ${path(blob([[X(s * (o.eyes - 25)), y - 24], [X(s * o.eyes), y - 32 - (o.arch ?? 0)], [X(s * (o.eyes + 28)), y - 23], [X(s * o.eyes), y - 26 - (o.arch ?? 0) + (o.brow ?? 0) * .3]]), o.brows ?? hair[1])}
      ${o.age ? stroke(blob([[x - 15, y + 15], [x, y + 20], [x + 15, y + 15]], false), dark, 2, `opacity="${o.age * .7}"`) : ''}`
  }
  const [m, f] = [o.lips, o.full], up = o.smile ? 7 : 0
  return `${o.back?.(X) ?? ''}
    ${path(poly([[X(-o.neck), 250], [X(-o.neck - 6), 400], [X(o.neck + 6), 400], [X(o.neck), 250]]), mid)}
    ${path(blob([[X(-o.neck - 4), 290], [X(0), chin + 34], [X(o.neck + 8), 300], [X(o.neck + 10), 400], [X(12), 400], [X(-20), chin + 20]]), dark, 'opacity=".85" filter="url(#b3)"')}
    ${o.clothes(X)}
    ${o.ears === false ? '' : [-1, 1].map((s) => path(blob([[X(s * (w - 4)), 180], [X(s * (w + 14)), 174], [X(s * (w + 15)), 204], [X(s * (w - 2)), 232]]), s < 0 ? light : dark)).join('')}
    <clipPath id="f"><path d="${outline}"/></clipPath>${path(outline, mid)}
    <g clip-path="url(#f)">
      ${path(blob([[X(-w - 20), 70], [X(-8), 90], [X(-14), 150], [X(-26), 212], [X(-24), 250], [X(-30), 330], [X(-w - 20), 330]]), light, 'filter="url(#b8)"')}
      ${path(blob([[X(w * .42), 60], [X(w * .5), 140], [X(w * .66), 190], [X(w * .4), 232], [X(w * .46), 268], [X(16), chin + 14], [X(w + 40), chin + 20], [X(w + 40), 60]]), dark, 'opacity=".9" filter="url(#b3)"')}
      ${stroke(blob([[X(w + 1), 120], [X(w), 192], [X(w * .93), 240], [X(jaw), 280], [X(jaw * .5), chin - 5]], false), '#4fc3c7', 7, 'opacity=".75" filter="url(#b3)"')}
      ${path(blob([[X(5), 192], [X(9), 226], [X(o.nose + 3), 242], [X(o.nose - 2), 251], [X(2), 253], [X(3), 230]]), dark, 'opacity=".9" filter="url(#b1)"')}
      ${stroke(`M${X(-1)} 196L${X(-3)} 238`, light, 6, 'opacity=".9" filter="url(#b3)"')}
      ${path(blob([[X(-o.nose), 247], [X(-7), 251], [X(0), 254], [X(8), 251], [X(o.nose), 247], [X(0), 260]]), '#3a1a1c', 'opacity=".55" filter="url(#b1)"')}
      ${o.age ? [-1, 1].map((s) => stroke(blob([[X(s * (o.nose + 6)), 246], [X(s * (m + 6)), 262], [X(s * (m + 9)), 280]], false), dark, 2.6, `opacity="${o.age * .8}" filter="url(#b1)"`)).join('') : ''}
      ${o.beard?.(X) ?? ''}
    </g>
    ${eye(-1)}${eye(1)}
    ${path(blob([[X(-m), 276 - up], [X(-m * .4), 275 - f * .7], [X(0), 276 - f * .5], [X(m * .4), 275 - f * .7], [X(m), 276 - up], [X(m * .3), 279], [X(-m * .3), 279]]), o.mouth[1])}
    ${path(blob([[X(-m), 276 - up], [X(-m * .3), 279], [X(m * .3), 279], [X(m), 276 - up], [X(m * .5), 281 + f * .7], [X(0), 282 + f], [X(-m * .5), 281 + f * .7]]), o.mouth[0])}
    ${stroke(blob([[X(-m - 1), 275 - up], [X(-m * .4), 278], [X(0), 279], [X(m * .4), 278], [X(m + 1), 275 - up]], false), '#2a1014', 2.4)}
    ${path(blob([[X(-14), 291 + f], [X(0), 294 + f], [X(16), 291 + f], [X(0), 299 + f]]), dark, 'opacity=".5" filter="url(#b3)"')}
    ${o.front?.(X) ?? ''}${o.over?.(X) ?? ''}`
}

const defs = `<defs>${[1, 3, 8, 20].map((b) => `<filter id="b${b}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('')}
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  1.1 0 0 0 -.38"/></filter>
  <linearGradient id="fond" x2="1" y2="1"><stop stop-color="#c2502a"/><stop offset=".5" stop-color="#5b2348"/><stop offset="1" stop-color="#101a3a"/></linearGradient></defs>`
const portrait = (o) => `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">${defs}<rect width="400" height="400" fill="url(#fond)"/><g transform="translate(0 14)">${face(o)}</g><rect width="400" height="400" filter="url(#grain)" opacity=".16" style="mix-blend-mode:overlay"/></svg>`

const PALE = ['#f6c79c', '#d98f69', '#8a4250'], TAN = ['#efb382', '#c67b54', '#74363f'], ROSE = ['#f7bd98', '#dc8367', '#93404c']
const shoulders = (color, shade, wide = 150, y = 344) => (X) => path(blob([[X(-wide - 30), 440], [X(-wide), y + 22], [X(-62), y - 12], [X(0), y + 26], [X(62), y - 12], [X(wide), y + 22], [X(wide + 30), 440]]), color)
  + path(blob([[X(20), y + 30], [X(66), y - 8], [X(wide), y + 24], [X(wide + 30), 440], [X(30), 440]]), shade, 'opacity=".9" filter="url(#b3)"')
const collar = (a, b) => (X) => path(poly([[X(-54), 318], [X(-76), 346], [X(-40), 392], [X(0), 362]]), a) + path(poly([[X(54), 318], [X(76), 346], [X(40), 392], [X(0), 362]]), b)
const both = (...list) => (X) => list.map((f) => f(X)).join('')
const shine = (points, color, w = 7) => stroke(blob(points, false), color, w, 'opacity=".55" filter="url(#b3)"')

const PEOPLE = {
  odile: { w: 76, jaw: 60, chin: 318, neck: 40, eyes: 35, skin: TAN, iris: '#5a7f6a', hair: ['#7c5a3c', '#4a3022'], nose: 17, lips: 27, full: 7, mouth: ['#b5544c', '#8e3a3c'], age: .8, open: 6, arch: 2,
    clothes: both(shoulders('#2f6f73', '#173f4c'), collar('#3f8a8b', '#1f5560')),
    front: (X) => path(blob([[X(-82), 170], [X(-74), 118], [X(-30), 104], [X(30), 104], [X(74), 118], [X(82), 170], [X(94), 128], [X(60), 60], [X(-60), 60], [X(-94), 128]]), '#5a3b28')
      + path(blob([[X(-92), 138], [X(-84), 76], [X(-40), 38], [X(12), 32], [X(62), 48], [X(90), 92], [X(94), 140], [X(48), 104], [X(0), 98], [X(-48), 106]]), '#c8342b')
      + path(blob([[X(30), 34], [X(66), 52], [X(92), 96], [X(94), 140], [X(58), 108], [X(52), 70]]), '#7d1a2a', 'filter="url(#b3)"')
      + [[-60, 88], [-34, 62], [-20, 88], [4, 52], [14, 82], [42, 66], [50, 96], [72, 90], [-76, 114]].map(([x, y]) => `<circle cx="${X(x)}" cy="${y}" r="4.6" fill="#f6e3c4"/>`).join('')
      + path(blob([[X(84), 112], [X(122), 92], [X(128), 116], [X(100), 126], [X(120), 158], [X(100), 162], [X(86), 134]]), '#a3262b') },
  theo: { w: 70, jaw: 50, chin: 314, neck: 34, eyes: 33, skin: PALE, iris: '#4d7389', hair: ['#d9a04c', '#8a5a2a'], nose: 15, lips: 25, full: 9, mouth: ['#cf7565', '#a65350'], open: 8, brow: 4,
    clothes: both(shoulders('#d8a93a', '#8b5a2a', 138), (X) => stroke(blob([[X(-46), 334], [X(0), 366], [X(46), 334]], false), '#7a2f2a', 9)),
    front: (X) => path(blob([[X(-78), 190], [X(-90), 130], [X(-72), 70], [X(-20), 40], [X(36), 42], [X(80), 78], [X(88), 134], [X(78), 190], [X(70), 140], [X(48), 124], [X(38), 146], [X(16), 118], [X(-4), 142], [X(-24), 116], [X(-44), 142], [X(-64), 128]]), '#c98a3a')
      + path(blob([[X(30), 44], [X(80), 80], [X(88), 134], [X(78), 188], [X(70), 140], [X(50), 122], [X(56), 84]]), '#6e3f2c', 'filter="url(#b3)"')
      + shine([[X(-70), 104], [X(-46), 68], [X(-10), 58]], '#ffe09a', 10) },
  raymond: { w: 84, jaw: 74, chin: 324, neck: 54, eyes: 36, skin: ROSE, iris: '#6b5a3e', hair: ['#c9c2b4', '#7e7a78'], brows: '#8f8a86', nose: 22, lips: 25, full: 6, mouth: ['#b8605a', '#934648'], age: .8, open: 6, brow: 5,
    clothes: both(shoulders('#efe4cc', '#8f8a9a', 160), collar('#fff6e0', '#a8a3b2'), (X) => [-1, 1].map((s) => path(poly([[X(s * 92), 338], [X(s * 114), 342], [X(s * 104), 440], [X(s * 80), 440]]), s < 0 ? '#2d4a7c' : '#182a52')).join('')),
    beard: (X) => path(blob([[X(-w0), 262], [X(0), 256], [X(w0), 262], [X(18), 270], [X(0), 267], [X(-18), 270]]), '#8f8a86'),
    front: (X) => [-1, 1].map((s) => path(blob([[X(s * 80), 128], [X(s * 94), 136], [X(s * 98), 182], [X(s * 84), 204], [X(s * 80), 168]]), s < 0 ? '#cfc8ba' : '#6f6b76')).join('') + `<ellipse cx="${X(-26)}" cy="112" rx="24" ry="9" fill="#fff0d4" opacity=".6" filter="url(#b3)"/>` },
  helene: { w: 70, jaw: 50, chin: 316, neck: 33, eyes: 34, skin: PALE, iris: '#3f6b5a', hair: ['#3b2430', '#1c1220'], nose: 14, lips: 26, full: 9, mouth: ['#b33a3c', '#86242e'], age: .3, open: 8, arch: 4, ears: false,
    back: (X) => path(blob([[X(-60), 60], [X(-102), 130], [X(-104), 230], [X(-92), 296], [X(-40), 300], [X(40), 300], [X(92), 296], [X(104), 230], [X(102), 130], [X(60), 60]]), '#20131d'),
    clothes: both(shoulders('#d9622b', '#7c2a2c', 156), collar('#f08a3c', '#9c3a2c')),
    front: (X) => path(blob([[X(-18), 96], [X(-56), 130], [X(-74), 190], [X(-72), 262], [X(-92), 298], [X(-108), 230], [X(-100), 120], [X(-58), 54], [X(4), 38], [X(66), 58], [X(102), 122], [X(108), 230], [X(92), 298], [X(72), 262], [X(76), 190], [X(56), 136]]), '#2f1c2a')
      + shine([[X(-88), 220], [X(-84), 140], [X(-48), 80]], '#c0623f', 9) + shine([[X(100), 220], [X(94), 140], [X(62), 78]], '#4fc3c7', 5) },
  denis: { w: 74, jaw: 60, chin: 322, neck: 42, eyes: 35, skin: TAN, iris: '#54719a', hair: ['#5c3a28', '#2c1a18'], nose: 18, lips: 25, full: 7, mouth: ['#a9534c', '#823a3c'], age: .5, open: 7, brow: 5,
    clothes: both(shoulders('#5c7a4a', '#2c3f3c', 148), (X) => stroke(blob([[X(-50), 332], [X(0), 366], [X(50), 332]], false), '#e6d6b0', 8) + stroke(`M${X(-74)} 340L${X(-40)} 440M${X(78)} 340L${X(44)} 440`, '#15100f', 11)),
    beard: (X) => path(blob([[X(-80), 220], [X(-56), 256], [X(-30), 262], [X(0), 260], [X(30), 262], [X(56), 256], [X(80), 220], [X(80), 330], [X(-80), 330]]), '#3a221d', 'opacity=".72" filter="url(#b3)"'),
    front: (X) => path(blob([[X(-78), 178], [X(-88), 120], [X(-66), 64], [X(-10), 42], [X(48), 50], [X(84), 94], [X(82), 178], [X(74), 134], [X(50), 104], [X(10), 98], [X(-30), 104], [X(-62), 128]]), '#4a2d22')
      + path(blob([[X(36), 48], [X(84), 94], [X(82), 178], [X(74), 134], [X(52), 104]]), '#1f1218', 'filter="url(#b3)"') + shine([[X(-64), 92], [X(-38), 64], [X(0), 56]], '#d98a50', 8) },
}
const w0 = 34

/** Judith Bastiac, version 1994 : cheveux roux coupés court et gonflés, créoles, veste à épaulettes. */
const judith = (smile) => ({ w: 71, jaw: 53, chin: 315, neck: 34, eyes: 34, skin: PALE, iris: '#4b7d6c', hair: ['#b5482a', '#6a2420'], nose: 15, lips: 29, full: 10, mouth: ['#d02f36', '#9a1c2a'], age: .55, open: 8, arch: 6, lash: 3.8, smile,
  back: (X) => path(blob([[X(-70), 60], [X(-112), 120], [X(-108), 200], [X(-84), 262], [X(84), 262], [X(108), 200], [X(112), 120], [X(70), 60]]), '#4e1a1e'),
  clothes: both((X) => path(poly([[X(-40), 330], [X(0), 400], [X(40), 330], [X(40), 420], [X(-40), 420]]), '#f4e6cf'), (X) => path(poly([[X(-46), 322], [X(-178), 352], [X(-196), 440], [X(-4), 440], [X(-34), 372]]), '#1f2f63') + path(poly([[X(46), 322], [X(178), 352], [X(196), 440], [X(4), 440], [X(34), 372]]), '#101a3a') + path(poly([[X(-46), 320], [X(-86), 356], [X(-58), 380], [X(-4), 440], [X(-30), 372]]), '#33498c') + path(poly([[X(46), 320], [X(86), 356], [X(58), 380], [X(4), 440], [X(30), 372]]), '#1b2a5a')),
  front: (X) => path(blob([[X(-70), 206], [X(-104), 214], [X(-116), 150], [X(-98), 80], [X(-46), 36], [X(18), 28], [X(78), 52], [X(112), 110], [X(114), 170], [X(100), 216], [X(74), 206], [X(78), 160], [X(62), 124], [X(20), 104], [X(-22), 126], [X(-60), 140]]), '#a83c26')
    + path(blob([[X(40), 34], [X(90), 66], [X(114), 130], [X(108), 206], [X(76), 206], [X(80), 156], [X(62), 118], [X(24), 100], [X(56), 82]]), '#5a1c22', 'filter="url(#b3)"')
    + shine([[X(-98), 170], [X(-90), 104], [X(-46), 58], [X(6), 46]], '#ffb26a', 11) + shine([[X(-52), 122], [X(-24), 92], [X(20), 78]], '#f08a4a', 7) + shine([[X(108), 190], [X(106), 130], [X(84), 80]], '#4fc3c7', 5),
  over: (X) => [-1, 1].map((s) => `<circle cx="${X(s * 80)}" cy="244" r="15" fill="none" stroke="${s < 0 ? '#ffd35c' : '#b8792c'}" stroke-width="5"/>`).join('') })

// ---------- Couverture, 600 × 800 ----------

function cover() {
  const water = 470
  const poplar = (x, y, h, o = 1) => path(blob([[x, y - h], [x + h * .1, y - h * .55], [x + h * .07, y], [x - h * .07, y], [x - h * .1, y - h * .55]]), '#0c0a1c', `opacity="${o}"`)
  const letters = (dx, dy, fill, more = '') => `<text transform="translate(${300 + dx} ${dy}) scale(1 1.42)" text-anchor="middle" font-family="Titre" font-weight="900" font-size="142" letter-spacing="-3" fill="${fill}" ${more}>LE BIEF</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">${defs}<defs>
    <linearGradient id="ciel" x2="0" y2="1"><stop stop-color="#07081f"/><stop offset=".32" stop-color="#2a1550"/><stop offset=".62" stop-color="#9c2a5c"/><stop offset=".86" stop-color="#ee6a34"/><stop offset="1" stop-color="#ffc766"/></linearGradient>
    <linearGradient id="eau" x2="0" y2="1"><stop stop-color="#e8683a"/><stop offset=".16" stop-color="#7a2355"/><stop offset=".5" stop-color="#1d1440"/><stop offset="1" stop-color="#05060f"/></linearGradient>
    <linearGradient id="or" x2="0" y2="1"><stop stop-color="#fff6c8"/><stop offset=".45" stop-color="#ffd23f"/><stop offset=".52" stop-color="#d98a12"/><stop offset="1" stop-color="#ffe27a"/></linearGradient>
    <linearGradient id="faisceau" x1="1" x2="0"><stop stop-color="#fff3bf" stop-opacity=".95"/><stop offset="1" stop-color="#fff3bf" stop-opacity="0"/></linearGradient>
    <filter id="vague" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".008 .09" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="26"/></filter></defs>
    <rect width="600" height="${water}" fill="url(#ciel)"/>
    ${[[90, 250, 190, 30], [470, 210, 220, 40], [300, 300, 260, 24], [540, 330, 160, 20], [60, 350, 150, 18]].map(([x, y, a, b], i) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${i % 2 ? '#1a0d3a' : '#451a5a'}" opacity=".75" filter="url(#b20)"/><ellipse cx="${x}" cy="${y + b * .8}" rx="${a * .8}" ry="5" fill="#ff8a5a" opacity=".5" filter="url(#b8)"/>`).join('')}
    ${(() => { const d = 'M452 196L438 246L456 252L424 312L440 318L398 404'; return stroke(d, '#c9b6ff', 16, 'opacity=".55" filter="url(#b8)"') + stroke(d, '#fff', 3.4) + stroke('M438 292L470 330L462 356', '#fff', 1.8, 'opacity=".9"') })()}
    ${[[22, 150], [54, 178], [90, 140], [520, 160], [552, 190], [584, 150]].map(([x, h]) => poplar(x, water + 6, h)).join('')}
    ${path(poly([[0, 446], [140, 440], [220, 452], [220, water + 4], [0, water + 4]]), '#0c0a1c')}
    ${path(poly([[384, 452], [600, 438], [600, water + 4], [384, water + 4]]), '#0c0a1c')}
    ${path(poly([[404, 452], [404, 398], [396, 398], [430, 364], [484, 364], [512, 398], [504, 398], [504, 452]]), '#0a0818')}
    <rect x="420" y="410" width="22" height="26" fill="#ffd968"/><rect x="430" y="410" width="2.4" height="26" fill="#0a0818"/><rect x="420" y="421" width="22" height="2.4" fill="#0a0818"/><circle cx="431" cy="423" r="42" fill="#ffb63d" opacity=".45" filter="url(#b8)"/>
    <rect y="${water}" width="600" height="${800 - water}" fill="url(#eau)"/>
    <g filter="url(#vague)">${Array.from({ length: 16 }, (_, i) => `<rect x="${428 - i * 1.6 + (i * 7) % 11}" y="${water + 5 + i * 11}" width="${26 + i * 2 - (i * 5) % 9}" height="4.5" rx="2" fill="#ffc34d" opacity="${.95 - i * .055}"/>`).join('')}<path d="M270 ${water}h60l70 90h-200z" fill="#ffc766" opacity=".6"/>${Array.from({ length: 13 }, (_, i) => `<rect x="${(i * 173) % 460 - 20}" y="${water + 16 + i * 17}" width="${120 + (i * 53) % 130}" height="${2 + i * .22}" fill="${i % 3 ? '#ff7a4a' : '#ffd08a'}" opacity="${.5 - i * .022}"/>`).join('')}</g>
    ${path(poly([[196, 404], [300, 418], [300, 508], [196, 520]]), '#130e24')}${path(poly([[404, 404], [300, 418], [300, 508], [404, 520]]), '#080613')}
    ${[214, 232, 250, 268, 286].map((x) => `<path d="M${x} 410V512" stroke="#4a2348" stroke-width="2.4"/>`).join('')}
    <path d="M176 400L424 400" stroke="#05040c" stroke-width="8"/><path d="M180 376H420M200 376V400M240 376V400M360 376V400M400 376V400" stroke="#05040c" stroke-width="3.4"/>
    ${path(poly([[300, 384], [0, 560], [0, 650]]), 'url(#faisceau)', 'opacity=".62" style="mix-blend-mode:screen" filter="url(#b3)"')}
    ${(() => { // Bastiac, à contre-jour sur la passerelle
      const x = 318, y = 400, c = '#05040c'
      const at = (list) => list.map(([a, b]) => [x + a, y + b])
      return path(blob(at([[-9, -124], [-14, -134], [-12, -147], [-2, -154], [9, -152], [16, -143], [15, -131], [9, -124], [0, -121]])), c)
        + path(blob(at([[-4, -128], [-5, -117], [-20, -112], [-29, -104], [-25, -86], [-16, -70], [-14, -60], [-20, -46], [-21, -26], [21, -26], [20, -46], [14, -60], [17, -72], [26, -88], [29, -104], [19, -112], [6, -117], [5, -128]])), c)
        + stroke(blob(at([[-25, -103], [-35, -82], [-34, -62], [-30, -38]]), false), c, 9) + stroke(blob(at([[25, -103], [37, -84], [30, -68], [17, -62]]), false), c, 9)
        + path(poly(at([[-18, -30], [-13, -4], [-20, 2], [-4, 2], [-1, -30]])), c) + path(poly(at([[2, -30], [6, 2], [22, 2], [14, -4], [18, -30]])), c)
        + stroke(blob([[x - 38, y - 62], [x - 39, y - 82], [x - 30, y - 105]], false), '#ff9a5a', 1.8, 'opacity=".9"') + `<circle cx="${x - 30}" cy="${y - 32}" r="6" fill="#fff6cf"/><circle cx="${x - 30}" cy="${y - 32}" r="22" fill="#fff0b0" opacity=".7" filter="url(#b8)"/>` })()}
    ${path(blob([[96, 604], [112, 578], [150, 568], [188, 576], [206, 600], [150, 612]]), '#15183a')}${path(blob([[82, 610], [120, 598], [176, 600], [196, 612], [140, 626], [92, 622]]), '#07081a')}
    ${path(blob([[108, 590], [124, 576], [152, 571], [170, 574], [136, 584], [116, 600]]), '#5a6ab0', 'opacity=".9" filter="url(#b1)"')}<circle cx="146" cy="590" r="7" fill="#ffd23f"/>${stroke('M146 584V596M140 590H152', '#8a5a12', 1.8)}
    ${[[150, 616, 92, 13], [150, 618, 136, 21], [150, 620, 190, 31]].map(([x, y, a, b], i) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none" stroke="#ffb27a" stroke-width="${2.6 - i * .6}" opacity="${.75 - i * .2}"/>`).join('')}
    <rect width="600" height="800" filter="url(#grain)" opacity=".28" style="mix-blend-mode:overlay"/>
    ${letters(5, 215, '#000', 'opacity=".7" filter="url(#b8)"')}${[6, 5, 4, 3, 2, 1].map((k) => letters(k, 206 + k, '#7a1420')).join('')}${letters(0, 206, 'url(#or)', 'stroke="#fff6c8" stroke-width="1.2"')}
    <text x="300" y="44" text-anchor="middle" font-family="Texte" font-weight="700" font-size="17" letter-spacing="5" fill="#ffe9c0">UNE ENQUÊTE DE JUDITH BASTIAC</text>
    <text x="300" y="716" text-anchor="middle" font-family="Texte" font-style="italic" font-size="25" fill="#ffe9c0">Cinq suspects. Une nuit d’orage.</text><text x="300" y="750" text-anchor="middle" font-family="Texte" font-style="italic" font-size="25" fill="#ffe9c0">Et l’eau qui ne dit rien.</text></svg>`
}

/** Chaque image, sa taille et son dessin. */
export const ROMAN = {
  couverture: { width: 600, height: 800, out: 900, draw: cover },
  ...Object.fromEntries(Object.entries({ ...PEOPLE, bastiac: judith(false), 'bastiac-sourire': judith(true) }).map(([id, o]) => [id, { width: 400, height: 400, out: 240, draw: () => portrait(o) }])),
}
