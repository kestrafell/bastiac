// SPDX-License-Identifier: GPL-3.0-or-later
// « Celle qui danse » : un tirage en noir et blanc, avec son grain et ses flous. Seule la lampe est rouge.

const defs = `<defs>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 1" result="g"/><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer></filter>
  ${[2, 5, 9, 16].map((n) => `<filter id="f${n}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${n}"/></filter>`).join('')}
  <radialGradient id="fond" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#8f8a84"/><stop offset="1" stop-color="#3a3634"/></radialGradient>
  <linearGradient id="peau" x1="0" x2="1"><stop offset="0" stop-color="#f3efe8"/><stop offset=".6" stop-color="#d8d2c9"/><stop offset="1" stop-color="#a49d94"/></linearGradient>
  <radialGradient id="vide" cx=".5" cy=".45" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>`
const shape = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`
const line = (d, color, width, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
const soft = (n, inner) => `<g filter="url(#f${n})">${inner}</g>`
const grain = (w, h, opacity = .38) => `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="${opacity}" style="mix-blend-mode:overlay"/>`

// ---------- Visages, 400 × 400 : même cadre, même lumière, pour ne désigner personne ----------

const HEAD = 'M200 92C260 92 282 138 280 196C278 258 244 304 200 304C156 304 122 258 120 196C118 138 140 92 200 92Z'
const eye = (x) => `<ellipse cx="${x}" cy="197" rx="15" ry="8.5" fill="#faf8f4"/><circle cx="${x}" cy="197" r="7.5" fill="#1d1a19"/><circle cx="${x + 2.5}" cy="194" r="2.2" fill="#fff"/>${line(`M${x - 17} 194q17-15 34 0`, '#1d1a19', 4)}`
const portrait = (o) => `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">${defs}<rect width="400" height="400" fill="url(#fond)"/>
  ${soft(9, shape('M40 410C50 350 110 326 200 326S350 350 360 410Z', '#15120f', 'opacity=".5"'))}
  ${o.back ?? ''}${shape('M164 280V338Q200 372 236 338V280Z', '#b9b2a8')}${soft(5, shape('M164 296Q200 330 236 296V318Q200 346 164 318Z', '#6b645d'))}
  ${o.clothes}${o.ears === false ? '' : `<ellipse cx="119" cy="206" rx="11" ry="19" fill="#d5cfc6"/><ellipse cx="281" cy="206" rx="11" ry="19" fill="#968f86"/>`}
  ${shape(HEAD, 'url(#peau)')}${soft(9, shape('M262 150C284 220 262 280 208 304C262 296 282 250 280 196Z', '#5f5852', 'opacity=".75"') + `<circle cx="158" cy="236" r="17" fill="#fff" opacity=".6"/>`)}
  ${soft(2, line('M205 200Q216 232 208 240', '#7d766e', 7))}${line('M192 243q10 6 19 0', '#4d4641', 4)}
  ${eye(166)}${eye(234)}${line(o.brows ?? 'M144 173q20-13 40-3M256 173q-20-13-40-3', o.brow ?? '#2a2523', o.thick ?? 6)}
  ${o.mouth ?? line('M176 270q24 10 48 0', '#3a2f2c', 6)}${o.front ?? ''}<rect width="400" height="400" fill="url(#vide)"/>${grain(400, 400)}</svg>`
const lips = (color) => shape('M172 267q14-10 28-3q14-7 28 3q-28 24-56 0Z', color) + line('M174 268q26 6 52 0', '#201a18', 2.5)

const PEOPLE = {
  // Un carré court, un col de postière.
  colette: { back: shape('M106 250C84 120 138 66 200 66S316 120 294 250Q276 266 258 250L142 250Q124 266 106 250Z', '#57504a'),
    clothes: shape('M44 410C52 352 112 330 164 324L200 366 236 324C288 330 348 352 356 410Z', '#3b3735') + shape('M164 322L200 368 172 388 138 336ZM236 322L200 368 228 388 262 336Z', '#eeeae2'),
    ears: false, brow: '#4a433e', mouth: lips('#8b7f78'),
    front: shape('M116 204C104 116 150 76 202 76S298 116 284 204C276 158 262 140 238 130C204 152 150 146 116 204Z', '#6a625b') + soft(5, line('M140 122Q180 92 226 100', '#c9c1b6', 9, 'opacity=".7"')) },
  // Une choucroute parfaite, des perles.
  yvette: { back: shape('M100 214C70 60 150 22 204 24S332 66 300 214C304 258 276 262 270 240L130 240C124 262 96 258 100 214Z', '#e6e0d5'),
    clothes: shape('M44 410C52 352 112 332 152 328Q200 372 248 328C288 332 348 352 356 410Z', '#b4ada3') + Array.from({ length: 9 }, (_, i) => `<circle cx="${152 + i * 12}" cy="${334 + 20 * Math.sin(Math.PI * i / 8)}" r="7" fill="#fbf9f4"/>`).join(''),
    ears: false, brow: '#6b625b', thick: 4, mouth: lips('#453a37'),
    front: shape('M112 196C100 128 142 92 200 100S300 128 288 196C282 150 256 126 200 134S118 150 112 196Z', '#e6e0d5') + soft(5, line('M126 90Q170 44 232 52', '#fff', 14, 'opacity=".9"') + line('M262 74Q300 130 290 210', '#8c847a', 14, 'opacity=".7"')) + '<circle cx="112" cy="250" r="9" fill="#fbf9f4"/><circle cx="288" cy="250" r="9" fill="#cfc8be"/>' },
  // Un chignon noir tiré, un foulard à pois, un sourire de scène.
  rosa: { back: `<circle cx="200" cy="52" r="34" fill="#1b1817"/>`,
    clothes: shape('M44 410C52 352 112 332 156 328H244C288 332 348 352 356 410Z', '#dcd6cc') + shape('M150 316Q200 356 250 316L262 346Q200 392 138 346Z', '#24201e') + [[160, 338], [184, 352], [212, 354], [238, 340]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#f6f3ec"/>`).join(''),
    brow: '#151210', thick: 8, mouth: shape('M168 262q32 8 64 0q-8 26-32 26t-32-26Z', '#3a2f2c') + shape('M175 266q25 6 50 0l-4 8q-21 5-42 0Z', '#fbf9f4'),
    front: shape('M116 194C102 112 150 74 200 74S298 112 284 194C272 142 246 118 200 116S128 142 116 194Z', '#1b1817') + soft(2, line('M138 120Q168 88 206 86', '#7a736b', 5)) + line('M119 226a11 11 0 1 0 .1 0M281 226a11 11 0 1 0 .1 0', '#efeae1', 4) },
  // Un béret, une barbe blanche, des lunettes relevées.
  edmond: { clothes: shape('M44 410C52 352 112 332 160 328L200 372 240 328C288 332 348 352 356 410Z', '#6c655e') + shape('M170 330L200 366 230 330Q200 346 170 330Z', '#f2eee6') + line('M118 336Q150 380 196 408M282 336Q250 380 204 408', '#15120f', 7),
    brow: '#ece7de', thick: 9, mouth: shape('M122 214C126 286 156 322 200 322S274 286 278 214C268 250 246 252 224 250Q200 240 176 250C154 252 132 250 122 214Z', '#a89f94') + line('M146 262q2 26 14 40M172 284q4 18 10 32M200 288v32M228 284q-4 18-10 32M254 262q-2 26-14 40', '#d6cfc4', 4) + line('M180 272q20 9 40 0', '#4d4641', 5) + soft(5, shape('M240 252Q270 246 276 226Q270 300 214 320Q250 296 240 252Z', '#8c847a')),
    front: shape('M100 146C96 90 150 54 214 58S318 104 296 138Q200 112 100 146Z', '#24201e') + line('M206 60l4-14', '#24201e', 7) + soft(5, line('M136 94Q180 70 232 78', '#6f6861', 10)) + shape('M116 148Q200 118 284 144L282 158Q200 130 118 162Z', '#15120f') + line('M140 178h50v36h-50zM210 178h50v36h-50zM190 190h20', '#15120f', 5) },
}
/** Judith Bastiac en 1973 : frange, cheveux longs, col roulé, deux grands anneaux. */
const judith = (smile) => ({ back: shape('M96 330C76 100 136 58 200 58S324 100 304 330Q282 342 262 326L138 326Q118 342 96 330Z', '#7d6a60'),
  clothes: shape('M44 410C52 356 112 338 152 330H248C288 338 348 356 356 410Z', '#a81f1c') + shape('M152 300Q200 332 248 300L254 346Q200 372 146 346Z', '#c43a33') + soft(5, shape('M256 344Q330 352 346 410H280Z', '#5e100d')),
  ears: false, brow: '#4d3c34', mouth: smile ? shape('M168 262q32 7 64 0q-10 24-32 24t-32-24Z', '#6e1a18') + shape('M176 265q24 5 48 0l-4 7q-20 4-40 0Z', '#fbf9f4') : lips('#a81f1c'),
  front: shape('M112 236C98 104 148 68 200 68S302 104 288 236C286 200 284 178 276 164Q200 142 124 164C116 178 114 200 112 236Z', '#7d6a60') + soft(5, line('M130 118Q172 82 230 90', '#d6c2b4', 11, 'opacity=".8"')) + line('M108 254a17 17 0 1 0 .1 0M292 254a17 17 0 1 0 .1 0', '#f3ede2', 5) })

// ---------- Couverture, 600 × 800 : la photo monte dans le bac ----------

/** La salle, telle qu'elle était, 400 × 500. La vitrine la montre autrement. */
const scene = () => `<rect width="400" height="500" fill="#4b4642"/>${soft(16, '<ellipse cx="200" cy="210" rx="170" ry="190" fill="#b5aea4"/>')}
  <rect y="392" width="400" height="108" fill="#2b2725"/>${soft(9, '<ellipse cx="200" cy="440" rx="150" ry="26" fill="#8d867d"/>')}
  <rect y="12" width="400" height="88" fill="#ddd7cc"/><text x="292" y="84" text-anchor="middle" font-family="Texte" font-size="78" fill="#26211f">MI</text>
  ${/* Deux rideaux cachent le reste du mot. */ ''}${[[-20, 232], [366, 60]].map(([x, w]) => `<g>${soft(5, `<rect x="${x + 5}" y="0" width="${w}" height="150" fill="#0d0b0a" opacity=".55"/>`)}<path d="M${x} 0H${x + w}V132${Array.from({ length: Math.round(w / 24) }, (_, i) => `q-${w / Math.round(w / 24) / 2} 16-${w / Math.round(w / 24)} 0`).join('')}Z" fill="#3a3532"/>${soft(2, Array.from({ length: Math.round(w / 24) }, (_, i) => line(`M${x + 8 + i * 24} 0V132`, '#5a534e', 7)).join(''))}</g>`).join('')}
  ${soft(5, `<circle cx="74" cy="204" r="23" fill="#d9d3c9"/>${shape('M44 214C36 168 54 160 74 160S112 168 104 214L92 194H56Z', '#1b1817')}${shape('M30 400C26 290 40 236 74 232S126 290 120 400Z', '#1b1817')}
    <rect x="26" y="262" width="26" height="80" fill="#f1ede5"/><rect x="52" y="260" width="46" height="84" fill="#7b746c"/><rect x="98" y="262" width="20" height="80" fill="#2b2624"/>${[276, 292, 308, 324].map((y) => `<circle cx="39" cy="${y}" r="4.5" fill="#1b1817"/>`).join('')}`)}
  ${soft(5, '<ellipse cx="216" cy="462" rx="104" ry="11" fill="#0d0b0a" opacity=".8"/>')}
  ${/* La danseuse : une jupe qui tourne, les deux bras ouverts, le ruban sur son bras gauche. */ ''}
  ${soft(2, shape('M196 270C150 318 104 388 92 436Q150 410 178 446Q214 416 250 450Q286 412 344 424C326 366 280 312 238 268Z', '#0f0d0c') + line('M214 290Q190 370 178 440M224 290Q246 370 250 444M206 286Q150 350 118 420M232 284Q286 350 318 414', '#4a4541', 4))}
  ${shape('M186 190Q216 176 248 190L240 276Q216 288 194 276Z', '#0f0d0c')}${line('M192 200Q158 214 146 176L130 136', '#0f0d0c', 20)}${line('M242 200Q286 206 304 164L322 130', '#0f0d0c', 20)}
  ${line('M129 134l-6-16', '#eee9e0', 13)}${line('M323 128l7-16', '#eee9e0', 13)}
  ${line('M312 138l22 9', '#fbf9f4', 13)}${line('M330 146q26 8 22 34t16 38M326 148q8 22-4 40t6 34', '#fbf9f4', 7)}
  ${shape('M182 190C172 128 194 112 217 112S262 128 252 190Q217 174 182 190Z', '#0f0d0c')}<ellipse cx="217" cy="154" rx="20" ry="25" fill="#e6e1d8"/>${shape('M194 146Q217 136 240 146L236 164Q224 168 217 160Q210 168 198 164Z', '#fffefb')}<ellipse cx="207" cy="153" rx="4.5" ry="3" fill="#0f0d0c"/><ellipse cx="227" cy="153" rx="4.5" ry="3" fill="#0f0d0c"/>
  ${line('M208 446l-6 22M226 446l10 20', '#eee9e0', 8)}`

function cover() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">${defs}<defs>
    <radialGradient id="lampe" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ff6a45"/><stop offset=".35" stop-color="#b3211b"/><stop offset="1" stop-color="#2c0605"/></radialGradient><clipPath id="papier"><rect width="400" height="500"/></clipPath></defs>
    <rect width="600" height="800" fill="url(#lampe)"/>
    <text x="300" y="112" text-anchor="middle" font-family="Titre" font-size="98" fill="#fff4ea">Celle qui danse</text>
    ${soft(9, '<rect x="48" y="172" width="504" height="584" rx="22" fill="#120202" opacity=".7"/>')}
    <rect x="44" y="154" width="512" height="586" rx="22" fill="#f0d9cd"/><rect x="58" y="168" width="484" height="558" rx="14" fill="#7d1c17"/>
    ${soft(5, '<rect x="84" y="196" width="432" height="526" fill="#2c0605" opacity=".8"/>')}
    <g transform="rotate(-1.5 300 440)"><rect x="86" y="180" width="428" height="528" fill="#fbf4ec"/><g transform="translate(500 194) scale(-1 1)" clip-path="url(#papier)">${scene()}</g><g transform="translate(100 194)">${grain(400, 500, .34)}</g></g>
    ${/* La pince du bac. */ ''}
    ${line('M566 566L470 664', '#3a1a10', 26)}${line('M566 564L470 660', '#d9a56a', 17)}${line('M590 590L474 668', '#3a1a10', 26)}${line('M590 588L474 664', '#c58d52', 17)}
    <rect width="600" height="800" fill="#ff3a20" opacity=".1" style="mix-blend-mode:multiply"/>
    <text x="300" y="777" text-anchor="middle" font-family="Texte" font-size="15" letter-spacing="2.6" fill="#fff4ea">UNE PETITE AFFAIRE DE BASTIAC</text></svg>`
}

/** Chaque image, sa taille et son dessin. */
export const TIRAGE = {
  couverture: { width: 600, height: 800, out: 900, draw: cover },
  ...Object.fromEntries(Object.entries({ ...PEOPLE, bastiac: judith(false), 'bastiac-sourire': judith(true) }).map(([id, o]) => [id, { width: 400, height: 400, out: 240, draw: () => portrait(o) }])),
}
