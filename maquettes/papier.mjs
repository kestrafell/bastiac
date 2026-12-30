// SPDX-License-Identifier: GPL-3.0-or-later
// « La part du pauvre » : du papier découpé. Des feuilles de couleur, posées l'une sur l'autre, et l'ombre de chacune.

const C = { night: '#15233f', deep: '#1f3560', blue: '#35588c', sky: '#7fa3c7', snow: '#eef4f8', gold: '#f0b93a', crust: '#c9822b', dark: '#8e5419', cream: '#fdf0d2', red: '#c03a22', wine: '#7d2015', green: '#4c7a5d', pink: '#eaa58f' }
/** Le grain du papier, et deux ombres : une feuille posée, une feuille plus haute. */
const defs = `<defs>
  <filter id="bas" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="1.5" dy="3" stdDeviation="2" flood-color="#0a1226" flood-opacity=".45"/></filter>
  <filter id="haut" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="7" stdDeviation="5" flood-color="#0a1226" flood-opacity=".5"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7 .9" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.4 -1.1"/></filter></defs>`
const sheet = (inner, how = 'bas') => `<g filter="url(#${how})">${inner}</g>`
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`
const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const rect = (x, y, w, h, fill, r = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const grain = (w, h) => `<rect width="${w}" height="${h}" filter="url(#grain)" opacity=".16"/>`

// ---------- Visages, 400 × 400 : même cadre, même regard, pour n'accuser personne ----------

function face(o) {
  const eye = (x) => circle(x, 196, 8, C.night) + circle(x + 2.6, 193, 2.4, '#fff')
  return `${o.back ?? ''}
    ${sheet(path('M168 262h64v74q-32 26-64 0z', o.shade))}
    ${sheet(o.clothes, 'haut')}
    ${sheet(circle(118, 206, 17, o.shade) + circle(282, 206, 17, o.shade))}
    ${sheet(path(o.head ?? 'M200 92C262 92 284 138 282 196C280 262 246 304 200 304C154 304 120 262 118 196C116 138 138 92 200 92Z', o.skin), 'haut')}
    ${o.cheeks === false ? '' : circle(150, 238, 17, o.blush ?? '#e58a73') + circle(250, 238, 17, o.blush ?? '#e58a73')}
    ${eye(166)}${eye(234)}
    ${path('M148 170q18-13 36-3l-1 7q-17-7-33 3z', o.brow)}${path('M252 170q-18-13-36-3l1 7q17-7 33 3z', o.brow)}
    ${sheet(path('M200 200q-19 36-12 42q12 9 25 0q6-8-13-42z', o.shade))}
    ${o.front ?? ''}
    ${path(o.mouth ?? 'M174 264q26 12 52 0q-8 21-26 21t-26-21z', o.lips ?? C.red)}
    ${o.top ?? ''}`
}
const star = (x, y, r, fill) => path(`M${Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * .45 : r; return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}` }).join('L')}Z`, fill)
const portrait = (o) => `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">${defs}<rect width="400" height="400" fill="${C.blue}"/>
  ${sheet(path('M0 0H400V130C330 96 300 150 230 118S90 150 0 100Z', C.deep))}${[[52, 60], [344, 74], [300, 30]].map(([x, y]) => sheet(star(x, y, 13, C.gold))).join('')}
  ${face(o)}${grain(400, 400)}</svg>`
const coat = (color, more = '') => path('M200 330C254 322 330 332 352 400L356 420H44L48 400C70 332 146 322 200 330Z', color) + more
const SKIN = [{ skin: '#f6d3b0', shade: '#e3ab84' }, { skin: '#c98d62', shade: '#a76b45' }, { skin: '#fbdcc0', shade: '#eab693' }]

const PEOPLE = {
  marius: { ...SKIN[2], brow: '#d9dde2',
    back: sheet(path('M112 190C96 150 108 112 138 104L262 104C292 112 304 150 288 190L282 232H118Z', '#e8ebee')),
    clothes: coat('#6d7f52', path('M200 332L150 338L186 420H214L250 338Z', C.cream) + path('M190 346h20l10 74h-40z', C.wine)),
    // Une moustache, et des lunettes remontées sur le front.
    front: sheet(path('M200 246C182 236 152 248 140 268C164 272 188 268 200 258C212 268 236 272 260 268C248 248 218 236 200 246Z', '#eef0f2')),
    mouth: 'M184 272q16 8 32 0q-5 12-16 12t-16-12z',
    top: sheet(`<g fill="none" stroke="${C.wine}" stroke-width="6"><circle cx="166" cy="138" r="21"/><circle cx="234" cy="138" r="21"/><path d="M187 136q13-8 26 0"/></g>`) },
  agathe: { ...SKIN[1], brow: '#231a1c', blush: '#b8614a',
    back: sheet([[108, 150, 46], [94, 206, 44], [104, 262, 40], [292, 150, 46], [306, 206, 44], [296, 262, 40], [150, 92, 48], [250, 92, 48], [200, 74, 48]].map(([x, y, r]) => circle(x, y, r, '#231a1c')).join('')),
    clothes: coat('#d9862a', [0, 1, 2].map((i) => path(`M${92 - i * 14} ${356 + i * 22}Q200 ${336 + i * 22} ${308 + i * 14} ${356 + i * 22}l2 8Q200 ${345 + i * 22} ${90 - i * 14} ${364 + i * 22}Z`, C.cream)).join('')),
    top: sheet([[142, 112, 25], [176, 98, 27], [214, 97, 27], [252, 110, 25]].map(([x, y, r]) => circle(x, y, r, '#2d2224')).join('')) + sheet(path('M112 128Q200 72 288 128l-4 17Q200 92 116 145Z', C.green)) },
  odette: { ...SKIN[0], brow: '#8a4a26',
    back: sheet(circle(200, 72, 40, '#a4582c')) + sheet(path('M106 214C92 128 138 76 200 76S308 128 294 214Z', '#a4582c')),
    clothes: coat('#3f6b8f', path('M200 330L140 334L200 392L260 334Z', C.cream) + [[96, 372], [138, 396], [306, 372], [264, 396], [70, 404], [332, 404]].map(([x, y]) => circle(x, y, 7, C.cream)).join('')),
    top: sheet(path('M116 186C116 118 154 88 200 88S284 118 284 186C262 160 240 132 200 130S138 160 116 186Z', '#b9683a')) + sheet(circle(118, 234, 8, C.gold) + circle(282, 234, 8, C.gold)) },
}
/** Judith Bastiac chez elle : le roux de ses cheveux, un col roulé, et la couronne qu'elle ne veut pas porter. */
const judith = (smile) => ({ ...SKIN[2], brow: '#7a2c17', lips: C.red,
  back: sheet(path('M104 262C76 150 126 78 200 78S324 150 296 262C286 288 262 286 254 268H146C138 286 114 288 104 262Z', '#a83b1c')),
  clothes: coat(C.wine, path('M160 322q40 22 80 0l6 26q-46 24-92 0z', '#9a2c1d')),
  mouth: smile ? 'M168 260q32 15 64 0q-9 29-32 29t-32-29z' : 'M178 270q22-7 44 0q-8 11-22 11t-22-11z',
  top: sheet(path('M112 204C108 132 150 92 200 92C250 92 292 132 288 204C276 172 262 150 236 136C206 166 150 164 112 204Z', '#c24a22')) + sheet(circle(116, 240, 7, C.gold) + circle(284, 240, 7, C.gold)) })

// ---------- Couverture, 600 × 800 : la galette se lève sur l'immeuble, et il lui manque une part ----------

function cover() {
  const cx = 300, cy = 262, R = 176
  const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r].map((v) => v.toFixed(1)).join(' ')
  const from = -.98, to = -.36
  // Le bord festonné, d'un côté de la part à l'autre.
  const steps = 34, sweep = Math.PI * 2 - (to - from)
  const rim = Array.from({ length: steps }, (_, i) => { const a = to + sweep * i / steps, b = to + sweep * (i + 1) / steps; return `Q${at((a + b) / 2, R + 15)} ${at(b, R)}` }).join('')
  const pie = (r) => `M${at((from + to) / 2, 8)}L${at(to, r)}A${r} ${r} 0 1 1 ${at(from, r)}Z`
  // Les rayures de la pâte, tournées comme un soleil.
  const cuts = Array.from({ length: 15 }, (_, i) => { const a = to + .12 + (sweep - .55) * i / 14; return `<path d="M${at(a, 26)}Q${at(a + .3, 92)} ${at(a + .1, R - 34)}" fill="none" stroke="${C.crust}" stroke-width="8" stroke-linecap="round"/>` }).join('')
  const lit = new Set(['0-1', '1-3', '2-0', '3-2'])
  const windows = [0, 1, 2, 3].flatMap((row) => [0, 1, 2, 3].map((col) => {
    const x = 136 + col * 90, y = 438 + row * 62, on = lit.has(`${row}-${col}`)
    return sheet(rect(x, y, 48, 42, C.cream, 4)) + rect(x + 5, y + 5, 38, 32, on ? C.gold : C.night, 2) + rect(x + 22, y + 5, 4, 32, C.cream, 0) + sheet(rect(x - 4, y + 38, 56, 7, C.snow, 3))
  })).join('')
  const roof = (x, y, w, h, fill, tall) => sheet(path(`M${x} 800V${y}L${x + w * .12} ${y - h}H${x + w * .88}L${x + w} ${y}V800Z`, fill) + rect(x + w * .2, y - h - tall, 22, tall + 6, fill), 'haut')
  const snow = [[40, 92, 5], [92, 208, 4], [70, 330, 6], [548, 120, 5], [520, 330, 4], [566, 236, 6], [156, 66, 4], [440, 50, 5], [30, 440, 4], [574, 420, 4], [494, 436, 5], [106, 402, 4]].map(([x, y, r]) => circle(x, y, r, C.snow)).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">${defs}<rect width="600" height="800" fill="${C.night}"/>
    ${sheet(circle(cx, cy, 262, C.deep), 'haut')}${sheet(circle(cx, cy, 224, C.blue), 'haut')}
    ${sheet(path(`M${at((from + to) / 2, 4)}L${at(to, R)}${rim}Z`, C.crust), 'haut')}${sheet(path(pie(R - 8), C.gold))}${cuts}
    ${sheet(snow)}
    ${roof(-50, 470, 210, 34, C.deep, 30)}${roof(440, 486, 220, 34, C.deep, 24)}
    ${roof(104, 424, 392, 46, C.sky, 32)}${sheet(path('M94 428L148 374H452L506 428Q486 440 470 427T430 428T388 428T344 428T300 428T256 428T212 428T170 428T130 428T94 428Z', C.snow))}
    ${windows}
    ${/* Au ras du trottoir, une lumière au sous-sol. */ sheet(rect(270, 684, 60, 17, C.cream, 3)) + rect(275, 688, 50, 10, C.gold, 1) + [287, 299, 311].map((x) => rect(x, 688, 3, 10, C.night, 0)).join('')}
    ${sheet(path('M0 712Q90 692 190 706T390 704T600 708V800H0Z', C.snow), 'haut')}
    <text x="300" y="${762}" text-anchor="middle" font-family="Titre" font-size="51" textLength="536" lengthAdjust="spacingAndGlyphs" fill="${C.wine}">La part du pauvre</text>
    <text x="300" y="786" text-anchor="middle" font-family="Texte" font-size="14" letter-spacing="2.6" fill="${C.deep}">UNE PETITE AFFAIRE DE BASTIAC</text>
    ${grain(600, 800)}</svg>`
}

/** Chaque image, sa taille et son dessin. */
export const PAPIER = {
  couverture: { width: 600, height: 800, out: 900, draw: cover },
  ...Object.fromEntries(Object.entries({ ...PEOPLE, bastiac: judith(false), 'bastiac-sourire': judith(true) }).map(([id, o]) => [id, { width: 400, height: 400, out: 240, draw: () => portrait(o) }])),
}
