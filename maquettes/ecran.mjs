// SPDX-License-Identifier: GPL-3.0-or-later
// « Indice de confiance » : ce que voit la machine, en lignes plus ou moins épaisses. Bastiac, elle, est au feutre sur un papier collant.

const C = { white: '#ffffff', ink: '#0e0f16', violet: '#4b24c9', note: '#ffe15a' }

/** Un dessin en gris devient des lignes : plus c'est sombre, plus la ligne est épaisse. `over` se pose par-dessus, sans être balayé. */
const scan = (width, height, gray, over, step = 7) => `<div style="position:relative;width:${width}px;height:${height}px;background:${C.white}"><canvas width="${width * 1.5}" height="${height * 1.5}" style="position:absolute;width:100%;height:100%"></canvas>
  <svg style="position:absolute;inset:0" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${over}</svg></div>
  <script>window.done = (async () => {
    const image = new Image()
    image.src = 'data:image/svg+xml,' + ${JSON.stringify(encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#fff"/>${gray}</svg>`))}
    await image.decode()
    const from = Object.assign(document.createElement('canvas'), { width: ${width}, height: ${height} }).getContext('2d')
    from.drawImage(image, 0, 0)
    const { data } = from.getImageData(0, 0, ${width}, ${height})
    const to = document.querySelector('canvas').getContext('2d')
    to.scale(1.5, 1.5)
    to.fillStyle = '${C.ink}'
    for (let y = ${step / 2}; y < ${height}; y += ${step}) for (let x = 0; x < ${width}; x++) {
      const at = (Math.min(${height - 1}, Math.round(y)) * ${width} + x) * 4
      const dark = 1 - data[at] / 255
      const thick = dark < .04 ? 0 : (.12 + dark * .84) * ${step}
      to.fillRect(x, y - thick / 2, 1.2, thick)
    }
  })()</script>`

const gray = (dark) => { const v = Math.round(255 * (1 - dark)); return `rgb(${v},${v},${v})` }
/** Les quatre coins d'un cadre de détection. */
const corners = (x, y, w, h, size = 34, width = 8) => `<path d="M${x} ${y + size}V${y}H${x + size}M${x + w - size} ${y}H${x + w}V${y + size}M${x + w} ${y + h - size}V${y + h}H${x + w - size}M${x + size} ${y + h}H${x}V${y + h - size}" fill="none" stroke="${C.violet}" stroke-width="${width}"/>`

// ---------- Visages, 400 × 400 : même cadre, même lumière, même regard, pour n'accuser personne ----------

const ellipse = (x, y, rx, ry, dark, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${gray(dark)}" ${more}/>`
const path = (d, dark, more = '') => `<path d="${d}" fill="${gray(dark)}" ${more}/>`
const line = (d, dark, width) => `<path d="${d}" fill="none" stroke="${gray(dark)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const HEAD = 'M122 176C118 96 282 96 278 176C284 244 252 312 200 314C148 312 116 244 122 176Z'
function person({ skin, back = '', clothes, coat, hair, more = '', mouth = 'M170 268Q200 276 230 268' }) {
  const deep = Math.min(.95, skin + .3)
  return `<defs><filter id="b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><clipPath id="h"><path d="${HEAD}"/></clipPath></defs>
    ${back}${path('M164 280H236V350Q200 384 164 350Z', skin + .16)}${path('M20 404Q34 344 150 326Q200 372 250 326Q366 344 380 404Z', coat)}${clothes ?? ''}
    ${ellipse(120, 204, 13, 24, skin + .1)}${ellipse(280, 204, 13, 24, skin + .1)}${path(HEAD, skin)}
    <g clip-path="url(#h)"><g filter="url(#b)">${path('M262 120Q300 240 214 330H320V110Z', deep)}${path('M112 130Q124 260 170 318H100Z', skin + .14)}${ellipse(162, 196, 26, 14, skin + .16)}${ellipse(238, 196, 26, 14, skin + .16)}${path('M200 200L222 250H196Z', skin + .2)}${ellipse(200, 296, 26, 9, skin + .15)}</g></g>
    ${[164, 236].map((x) => `${path(`M${x - 20} 200Q${x} 184 ${x + 20} 200Q${x} 214 ${x - 20} 200Z`, .02)}${ellipse(x, 199, 8.5, 8.5, .95)}${line(`M${x - 21} 199Q${x} 182 ${x + 21} 199`, .9, 5)}`).join('')}
    ${line('M142 174Q164 160 186 172M214 172Q236 160 258 174', .85, 9)}${line('M184 246Q200 256 216 246', deep, 6)}${line(mouth, .85, 7)}${line('M178 284Q200 292 222 284', skin + .18, 5)}${hair}${more}`
}
const PEOPLE = {
  // Un carré net, une veste noire, un grand col blanc.
  solene: { skin: .1, coat: .9, back: path('M104 190C92 80 308 80 296 190L302 300H98Z', .8), clothes: path('M150 326L200 372L250 326L262 350L206 404H194L138 350Z', .04),
    hair: path('M116 200C112 116 150 92 200 90C258 90 290 122 284 200C274 170 262 146 246 132C214 152 160 152 136 146C124 160 120 178 116 200Z', .88) + line('M150 104Q196 90 244 108', .5, 5) },
  // Crâne ras, barbe courte, sweat à capuche.
  ousmane: { skin: .5, coat: .34, clothes: path('M126 332Q200 420 274 332Q290 352 262 376Q200 420 138 376Q110 352 126 332Z', .5) + line('M178 372V404M222 372V404', .05, 6),
    hair: path('M121 172C118 96 282 96 279 172C268 138 246 122 200 122S132 138 121 172Z', .94) + path('M126 226C132 290 160 318 200 318S268 290 274 226C262 262 246 262 200 256S138 262 126 226Z', .88), mouth: 'M172 272Q200 280 228 272' },
  // Des boucles, un casque audio autour du cou.
  milan: { skin: .12, coat: .6, clothes: line('M112 352Q200 404 288 352', .95, 16) + ellipse(108, 340, 24, 34, .95) + ellipse(292, 340, 24, 34, .95),
    hair: [[128, 150, 26], [146, 116, 30], [184, 98, 32], [224, 98, 32], [258, 118, 30], [274, 152, 25], [166, 132, 24], [206, 128, 26], [242, 136, 24]].map(([x, y, r]) => ellipse(x, y, r, r, .72) + line(`M${x - r * .5} ${y}a${r * .5} ${r * .5} 0 1 1 ${r * .7} ${r * .4}`, .34, 5)).join(''), mouth: 'M172 270Q200 274 228 270' },
  // Des cheveux gris tirés, des lunettes carrées, un foulard.
  agathe: { skin: .08, coat: .2, back: ellipse(200, 84, 44, 38, .46), clothes: path('M138 326Q200 372 262 326L276 364Q200 412 124 364Z', .82) + [[156, 352], [184, 368], [216, 368], [244, 352], [200, 388]].map(([x, y]) => ellipse(x, y, 7, 7, .05)).join(''),
    hair: path('M118 190C108 106 152 88 200 88S292 106 282 190C276 150 252 122 200 120S124 150 118 190Z', .4) + line('M136 134Q164 106 190 100M264 134Q236 106 210 100', .16, 4), more: line('M138 180H190V220H138ZM210 180H262V220H210ZM190 194H210M138 194L122 190M262 194L278 190', .95, 7) },
  // Cheveux en brosse, moustache, chemise à carreaux.
  remi: { skin: .16, coat: .22, clothes: line('M70 352V404M116 340V404M284 340V404M330 352V404M34 380H366', .6, 9) + path('M150 326L200 372L176 396L132 340ZM250 326L200 372L224 396L268 340Z', .5),
    hair: path('M120 176L116 132L132 142L134 108L154 122L166 90L184 112L202 84L218 112L238 92L246 122L268 110L266 142L284 134L280 176C268 144 240 130 200 130S132 144 120 176Z', .62) + path('M160 262Q180 244 200 254Q220 244 240 262Q222 268 200 266Q178 268 160 262Z', .72), mouth: 'M180 278Q200 284 220 278' },
}
const portrait = (o) => scan(400, 400, person(o), corners(58, 46, 284, 296))

/** Judith Bastiac, au feutre noir, sur un papier collant : la seule chose que la machine n'a pas dessinée. */
const felt = (d, width = 9) => `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const judith = (smile) => `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="${C.note}"/><rect width="400" height="46" fill="#f2cf3c"/>
  ${/* Un carré court, une mèche, des cils, des lèvres, une boucle d'oreille. */ ''}<path d="M106 262C84 120 128 60 204 60C284 58 318 122 294 262Q276 270 262 258L272 176H130L138 258Q124 270 106 262Z" fill="${C.ink}"/>
  <path d="M130 170C126 236 152 304 200 308C250 304 276 236 270 170Q246 156 232 128Q196 168 130 170Z" fill="${C.note}"/>${felt('M130 200C132 246 156 304 200 308C246 304 268 246 270 200', 8)}
  ${felt('M148 178Q166 166 184 177M216 177Q234 166 252 178', 6)}${[[167, -1], [233, 1]].map(([x, side]) => `${felt(`M${x - 17} 205Q${x} 188 ${x + 17} 205`, 7)}${felt(`M${x + side * 17} 205l${side * 9} -8`, 6)}<circle cx="${x}" cy="207" r="7" fill="${C.ink}"/>`).join('')}
  ${felt('M202 212L194 242Q202 250 211 244', 5)}<path d="${smile ? 'M166 262Q184 258 200 264Q216 258 234 262Q200 300 166 262Z' : 'M174 270Q188 260 200 266Q212 260 226 270Q200 288 174 270Z'}" fill="${C.ink}"/>${smile ? felt('M160 258L168 265M240 258L232 265', 5) : ''}
  ${[124, 276].map((x) => `<circle cx="${x}" cy="284" r="9" fill="${C.violet}"/>`).join('')}${felt('M180 308V336L112 354Q68 368 58 404M220 308V336L288 354Q332 368 342 404M180 336L200 372L220 336')}
  ${/* Le stylo sur l'oreille. */ ''}<path d="M286 196L338 112" stroke="${C.violet}" stroke-width="13" stroke-linecap="round"/><path d="M286 196L277 211" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/></svg>`

// ---------- Couverture, 600 × 800 : la machine a trouvé son coupable ----------

function cover() {
  // Un couloir de serveurs, en perspective. Au milieu, un cactus.
  const racks = [0, 1, 2, 3, 4].flatMap((i) => {
    const near = 1 / (1 + i * .62), far = 1 / (1 + (i + .86) * .62)
    const x = (k) => 300 * k, top = (k) => 500 - 330 * k, foot = (k) => 500 + 250 * k
    return [-1, 1].flatMap((side) => {
      const at = (k) => 300 + side * x(k) * 1.02
      const slots = [.12, .24, .36, .48, .6, .72, .84].map((t) => { const y = (k) => top(k) + (foot(k) - top(k)) * t
        return line(`M${at(near) - side * 8 * near} ${y(near)}L${at(far)} ${y(far)}`, .25, 7 * far) }).join('')
      return path(`M${at(near)} ${top(near)}L${at(far)} ${top(far)}V${foot(far)}L${at(near)} ${foot(near)}Z`, .62 + i * .07) + slots
    })
  }).reverse().join('')
  // Un cactus en pot, bien en face. Un peu de vide autour, pour qu'on ne voie que lui.
  const trunk = (d, width) => line(d, .8, width) + line(d, .5, width * .5) + line(d, .85, width * .16)
  const plant = `<rect x="196" y="382" width="208" height="298" fill="#fff"/>${line('M200 672H400', .3, 5)}
    ${trunk('M262 536H238Q222 536 222 518V486', 32)}${trunk('M338 510H362Q378 510 378 492V452', 32)}${trunk('M300 584V430', 66)}
    ${path('M246 588H354L338 668H262Z', .32)}${path('M322 588H354L338 668H314Z', .62)}${path('M238 574H362V596H238Z', .9)}`
  const floor = path('M0 750L252 540H348L600 750Z', .1)
  return scan(600, 800, `<g>${floor}${racks}<rect x="248" y="440" width="104" height="122" fill="${gray(.04)}"/></g>${plant}<rect width="600" height="176" fill="#fff"/><rect y="722" width="600" height="78" fill="#fff"/>`,
    `<g font-family="Titre" font-weight="700" fill="${C.ink}"><text x="40" y="84" font-size="58" letter-spacing="-2">Indice</text><text x="40" y="146" font-size="58" letter-spacing="-2">de confiance</text></g>
    ${corners(186, 372, 228, 318, 46, 10)}<rect x="181" y="322" width="238" height="46" fill="${C.violet}"/><text x="300" y="353" text-anchor="middle" font-family="Titre" font-weight="700" font-size="24" fill="#fff">COUPABLE 94 %</text>
    <text x="40" y="766" font-family="Titre" font-weight="700" font-size="19" fill="${C.ink}">UNE ENQUÊTE DE BASTIAC</text><rect x="0" y="0" width="600" height="8" fill="${C.violet}"/>`)
}

/** Chaque image, sa taille et son dessin. */
export const ECRAN = {
  couverture: { width: 600, height: 800, out: 900, draw: cover },
  ...Object.fromEntries(Object.entries({ ...Object.fromEntries(Object.entries(PEOPLE).map(([id, o]) => [id, () => portrait(o)])), bastiac: () => judith(false), 'bastiac-sourire': () => judith(true) }).map(([id, draw]) => [id, { width: 400, height: 400, out: 240, draw }])),
}
