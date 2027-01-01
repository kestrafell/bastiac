// SPDX-License-Identifier: GPL-3.0-or-later
// « Le disque a sauté » : une pochette de disque des années 80. Des visages clairs, des aplats, trois néons sur du violet.

const C = { night: '#140a26', plum: '#2b1450', violet: '#5b2aa0', pink: '#ff2e88', cyan: '#19c6e6', ink: '#120c1c', skin: '#fbe9e0', shade: '#e7b9b4', white: '#ffffff', red: '#e0182d', blue: '#1f4fd8' }
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`
const line = (d, color, w, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
const circle = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`

// ---------- Visages, 400 × 400 : même cadre, même lumière blanche. Les tenues ont leur vraie couleur. ----------

const eye = (x, s, o) => `${o.lid ? path(`M${x - 25} 186Q${x} 158 ${x + 27 * (s > 0 ? 1.15 : 1)} 182Q${x} 176 ${x - 25} 186Z`, o.lid) : ''}${path(`M${x - 21} 193Q${x} 174 ${x + 21} 193Q${x} 206 ${x - 21} 193Z`, '#fff')}${circle(x, 191, 8.6, o.iris ?? '#3a4a66')}${circle(x, 191, 4.2, C.ink)}${circle(x + 3, 188, 2, '#fff')}${line(`M${x - 22} 193Q${x} 172 ${x + 22} 193`, C.ink, o.lash ?? 4)}`
function portrait(o) {
  const w = o.w ?? 74, chin = o.chin ?? 302, X = (d) => 200 + d
  const head = `M200 84C${X(w * .8)} 84 ${X(w)} 124 ${X(w)} 176C${X(w)} 226 ${X(w * .78)} 264 ${X(34)} ${chin - 6}Q200 ${chin + 8} ${X(-34)} ${chin - 6}C${X(-w * .78)} 264 ${X(-w)} 226 ${X(-w)} 176C${X(-w)} 124 ${X(-w * .8)} 84 200 84Z`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs><clipPath id="t"><path d="${head}"/></clipPath></defs>
  <rect width="400" height="400" fill="${C.plum}"/>${path('M0 400L0 250L400 60V400Z', C.violet)}${path('M0 250L400 60V74L0 264Z', C.pink)}${path('M0 278L400 88V94L0 284Z', C.cyan)}
  ${Array.from({ length: 40 }, (_, i) => circle(22 + (i % 8) * 20, 22 + Math.floor(i / 8) * 20, 2.6, C.cyan, 'opacity=".55"')).join('')}
  ${o.back ?? ''}${path(`M162 262V330Q200 366 238 330V262Z`, C.skin)}${path(`M162 284Q200 326 238 284V306Q206 344 162 312Z`, C.shade)}
  ${o.clothes}${o.ears === false ? '' : `<ellipse cx="${X(-w)}" cy="202" rx="11" ry="19" fill="${C.skin}"/><ellipse cx="${X(w)}" cy="202" rx="11" ry="19" fill="${C.shade}"/>`}
  ${path(head, C.skin)}<g clip-path="url(#t)">${path('M252 90Q262 200 214 320H320V90Z', C.shade, 'opacity=".8"')}${o.cheeks ? path('M126 236L170 222L150 262Z', C.pink, 'opacity=".35"') + path('M274 236L232 222L250 262Z', C.pink, 'opacity=".35"') : ''}${o.beard ?? ''}</g>
  ${eye(168, -1, o)}${eye(232, 1, o)}${line(o.brows ?? 'M143 165Q166 150 189 160M257 165Q234 150 211 160', o.brow ?? C.ink, o.thick ?? 5)}
  ${line('M193 240Q200 246 207 240', '#a8605f', 3.5)}${o.age ? line('M146 212Q156 219 168 216M254 212Q244 219 232 216M162 248Q156 262 161 272M238 248Q244 262 239 272', '#c98d8b', 2.6) : ''}
  ${o.mouth}${o.front ?? ''}</svg>`
}
const lips = (color) => path('M172 268Q188 258 200 263Q212 258 228 268Q200 292 172 268Z', color) + line('M173 268Q200 275 227 268', '#4a0d22', 2.2)
const plain = line('M176 270Q200 278 224 270', '#8d3f45', 5)
const body = 'M28 410C38 350 100 332 156 322Q200 366 244 322C300 332 362 350 372 410Z'

const PEOPLE = {
  // Un blouson de satin rouge, une nuque longue, un casque autour du cou.
  franck: { back: path('M124 130C114 190 130 250 122 322L168 312V200H232V312L278 322C270 250 286 190 276 130Z', '#3a2418'),
    clothes: path(body, C.red) + path('M244 322C300 332 362 350 372 410H262Z', '#a80f22') + path('M156 322L200 410L244 322Q200 366 156 322Z', C.ink) + line('M118 330Q150 392 190 408M282 330Q250 392 210 408', '#4b4458', 12) + `<rect x="92" y="306" width="36" height="56" rx="15" fill="${C.ink}"/><rect x="272" y="306" width="36" height="56" rx="15" fill="${C.ink}"/>`,
    brow: '#3a2418', thick: 7, mouth: plain, beard: path('M120 236Q160 262 172 256Q200 246 228 256Q240 262 280 236L270 330H130Z', '#3a2418', 'opacity=".16"'),
    front: path('M122 176C106 92 150 52 210 56S296 98 280 176C270 140 262 126 250 118Q224 132 190 122Q150 118 134 140Q126 156 122 176Z', '#3a2418') + line('M146 98Q180 70 226 78M140 116Q176 92 232 100', '#7a4f36', 5) },
  // Une robe rouge, des boucles argentées, de grandes boucles d'oreilles.
  gisele: { back: [[116, 120], [104, 160], [108, 204], [122, 242], [284, 120], [296, 160], [292, 204], [278, 242]].map(([x, y]) => circle(x, y, 30, '#a9a4b8')).join(''),
    clothes: path('M44 410C54 356 104 340 140 334Q200 400 260 334C296 340 346 356 356 410Z', C.red) + path('M260 334C296 340 346 356 356 410H232Q252 372 260 334Z', '#a80f22'),
    ears: false, age: true, cheeks: true, lid: '#9c7fe0', brow: '#6c6579', thick: 3.6, mouth: lips(C.red),
    front: [[132, 112], [158, 84], [192, 72], [228, 76], [260, 96], [276, 126]].map(([x, y], i) => circle(x, y, 27, i % 2 ? '#cfcadb' : '#e6e2ee')).join('') + `${path('M118 236L104 272L132 272Z', '#f2c230')}${path('M282 236L268 272L296 272Z', '#f2c230')}` },
  // Un bleu de travail, des cheveux courts en brosse, un crayon sur l'oreille.
  magali: { clothes: path(body, C.blue) + path('M244 322C300 332 362 350 372 410H262Z', '#15379c') + path('M156 322L128 344L176 392L200 362ZM244 322L272 344L224 392L200 362Z', '#3f6df0') + `<rect x="92" y="366" width="52" height="44" fill="#15379c"/>${line('M106 366v-16M120 366v-20', '#f2c230', 6)}`,
    lid: '#19c6e6', lash: 5, brow: '#1c1420', thick: 6.5, mouth: lips('#b2385a'),
    front: path('M124 172C112 112 128 70 146 60L152 74L170 46L180 66L200 38L214 64L236 46L240 72L262 62C282 86 288 130 276 172C270 142 258 126 240 120Q200 110 160 120C140 126 130 142 124 172Z', '#1c1420') + line('M160 84L170 104M196 72L200 100M234 82L228 104', '#4a6ad0', 5) + line('M262 168L300 148', '#f2c230', 7) + line('M300 148L306 145', C.ink, 7) },
  // Un gilet bleu, un chignon châtain, des lunettes au bout d'une chaîne.
  monique: { w: 78, chin: 304, back: circle(200, 56, 38, '#8a4b2c') + path('M114 196C96 100 150 62 200 62S304 100 286 196Z', '#8a4b2c'),
    clothes: path(body, C.blue) + path('M244 322C300 332 362 350 372 410H232Z', '#15379c') + path('M156 322L200 410L244 322Q200 366 156 322Z', '#ffffff') + [352, 378].map((y) => circle(174 + (y - 352) * .5, y + 14, 4.5, '#dfe7ff')).join(''),
    age: true, cheeks: true, lid: '#6fb7c9', brow: '#6b3a22', thick: 4.4, mouth: lips('#c2476a'),
    front: path('M122 178C114 110 150 82 202 82S288 110 278 178C268 138 244 118 198 120S132 140 122 178Z', '#a8623c') + line('M150 112Q176 92 204 92M214 92Q244 96 262 124', '#d59a70', 4) + line('M139 192a27 24 0 1 0 54 0a27 24 0 1 0 -54 0M207 192a27 24 0 1 0 54 0a27 24 0 1 0 -54 0M193 188q7-5 14 0', '#8b2f5a', 3.6) + line('M139 194Q108 250 118 330M261 194Q292 250 282 330', '#f2c230', 2.6, 'stroke-dasharray="1 6"') },
  // Une veste blanche, un nœud papillon, une moustache.
  sylvain: { clothes: path(body, C.white) + path('M244 322C300 332 362 350 372 410H232Z', '#cfc8de') + path('M156 322L134 340L186 410H200V366ZM244 322L266 340L214 410H200V366Z', '#ece7f4') + line('M156 322L134 340L186 410M244 322L266 340L214 410', '#9a90b0', 2.5) + path('M200 366L170 350V382ZM200 366L230 350V382Z', C.ink) + circle(200, 366, 6, '#4b4458'),
    brow: '#5a3212', thick: 7, mouth: line('M180 276Q200 282 220 276', '#8d3f45', 5) + path('M200 252Q176 248 160 268Q182 272 200 263Q218 272 240 268Q224 248 200 252Z', '#5a3212'),
    front: path('M124 176C108 108 140 66 196 64S294 98 278 176C272 148 266 134 262 126Q206 124 166 96Q140 122 124 176Z', '#5a3212') + line('M172 84Q214 110 262 110M182 74Q224 92 260 94', '#a4672f', 4.5) },
}
/** Judith Bastiac en 1988 : une grande crinière brune, un imperméable, des créoles. */
const judith = (smile) => ({ back: path('M200 40C96 36 70 128 84 196C64 232 72 292 108 318L150 300V180H250V300L292 318C328 292 336 232 316 196C330 128 304 36 200 40Z', '#4a2030') + line('M92 210Q84 262 112 304M308 210Q316 262 288 304M104 150Q88 190 100 230M296 150Q312 190 300 230', '#8c4560', 5),
  clothes: path(body, '#d9b98a') + path('M244 322C300 332 362 350 372 410H232Z', '#ab8857') + path('M152 306L104 336L160 398L200 360ZM248 306L296 336L240 398L200 360Z', '#edd3a8') + line('M152 306L104 336L160 398L200 360L240 398L296 336L248 306', '#8a6a3e', 3) + path('M164 330L200 404L236 330Q200 362 164 330Z', C.ink),
  ears: false, lid: '#b07fe8', lash: 5, brow: '#4a2030', thick: 6, cheeks: true,
  mouth: smile ? path('M166 262Q200 272 234 262Q226 292 200 292T166 262Z', '#b3126b') + path('M174 266Q200 274 226 266L222 274Q200 281 178 274Z', '#fff') : lips('#b3126b'),
  front: path('M118 196C100 110 142 64 200 66S300 110 282 196C280 158 268 136 250 122C232 142 190 140 168 116C142 132 122 158 118 196Z', '#4a2030') + line('M150 98Q184 74 224 84M140 120Q150 100 166 94M238 96Q262 108 272 140', '#8c4560', 5) + line('M118 236a15 15 0 1 0 .1 0M282 236a15 15 0 1 0 .1 0', '#f2c230', 4.5) })

// ---------- Couverture, 600 × 800 : trois fois la même personne, sous trois lampes ----------

const dancer = (x, fill, edge) => `<g transform="translate(${x} 430)">${circle(0, -4, 25, fill)}${path('M-12 20H12L34 32L66 -34L80 -28L52 56L28 62L30 128L52 232H30L4 146L-22 232H-44L-26 128L-28 62L-58 92L-88 52L-78 42L-56 66L-32 32Z', fill)}${edge ? line('M34 32L66 -34M28 62L30 128L52 232', edge, 3) : ''}</g>`
function cover() {
  const cx = 300, cy = 560
  const beam = (x, to, color) => path(`M${x - 12} 214L${to - 104} 668H${to + 104}L${x + 12} 214Z`, color, 'opacity=".34"') + path(`M${x - 6} 214L${to - 62} 668H${to + 62}L${x + 6} 214Z`, color, 'opacity=".4"')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><filter id="neon" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="9"/></filter><clipPath id="page"><rect width="600" height="800"/></clipPath></defs>
  <g clip-path="url(#page)"><rect width="600" height="800" fill="${C.night}"/>
  ${Array.from({ length: 84 }, (_, i) => circle((i * 97) % 600, 226 + (i * 61) % 330, 1 + i % 3, i % 2 ? C.cyan : C.pink, 'opacity=".5"')).join('')}
  <g transform="translate(${cx} 668) scale(1 .34)">${circle(0, 0, 330, '#050208')}${Array.from({ length: 15 }, (_, i) => `<circle r="${316 - i * 14}" fill="none" stroke="${i % 5 === 2 ? '#6a4fa0' : '#2c1d48'}" stroke-width="${i % 5 === 2 ? 4 : 2.5}"/>`).join('')}${circle(0, 0, 92, C.pink)}${circle(0, 0, 70, '#ffd1e4')}${circle(0, 0, 13, C.night)}</g>
  ${beam(120, 128, '#ff2238')}${beam(300, 300, '#2f6bff')}${beam(480, 472, '#9a3cff')}
  ${[[120, '#ff2238'], [300, '#2f6bff'], [480, '#9a3cff']].map(([x, c]) => path(`M${x - 30} 176H${x + 30}L${x + 20} 216H${x - 20}Z`, '#3a2a5c') + `<ellipse cx="${x}" cy="216" rx="20" ry="6" fill="${c}"/><ellipse cx="${x}" cy="215" rx="9" ry="3" fill="#fff"/>`).join('')}<rect x="60" y="168" width="480" height="9" fill="#3a2a5c"/>
  ${dancer(128, '#ff3b4e', '#ffb3ba')}${dancer(300, C.ink, '')}${dancer(472, C.ink, '')}
  ${/* Le bras de la platine, en l'air : il vient de sauter. */ ''}${line('M620 742L452 716L352 724', '#d9d3e6', 9)}${line('M352 724L338 712', '#d9d3e6', 15)}${line('M326 740l-16 10M334 748l-6 16M318 726l-18-2', '#ffe14d', 5)}
  <g font-family="Neon" text-anchor="middle"><g filter="url(#neon)" fill="${C.pink}" opacity=".9"><text x="300" y="76" font-size="62">LE DISQUE</text></g><text x="300" y="76" font-size="62" fill="#ffe3ef">LE DISQUE</text>
  <g filter="url(#neon)" fill="${C.cyan}" opacity=".9"><text x="300" y="146" font-size="62">A SAUTE</text></g><text x="300" y="146" font-size="62" fill="#e2fbff">A SAUTE</text></g>ACCENT
  <rect y="770" width="600" height="30" fill="${C.pink}"/><text x="300" y="792" text-anchor="middle" font-family="Texte" font-size="18" letter-spacing="4" fill="${C.night}">UNE ENQUÊTE DE JUDITH BASTIAC</text></g></svg>`
    // La police n'a pas d'accent sur ses capitales : on le dessine, du même néon.
    .replace('ACCENT', `<g transform="translate(424 92)">${line('M0 0L18 -10', C.cyan, 9, 'opacity=".6"')}${line('M0 0L18 -10', '#e2fbff', 4)}</g>`)
}

export const POCHETTE = { ...Object.fromEntries(Object.entries({ ...PEOPLE, bastiac: judith(false), 'bastiac-sourire': judith(true) }).map(([id, o]) => [id, { width: 400, height: 400, out: 240, draw: () => portrait(o) }])),
  couverture: { width: 600, height: 800, out: 900, draw: cover } }
