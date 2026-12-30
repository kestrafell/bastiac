// SPDX-License-Identifier: GPL-3.0-or-later
// « L'exemplaire sept » : quelques traits de plume bleue, un aplat, et beaucoup de blanc.

const C = { paper: '#fbfaf5', ink: '#1f3f94', pale: '#c3cfeb', black: '#1b1b1d' }
/** Un trait de plume : deux fois le même, un peu décalé, pour que l'encre ait des pleins. */
const pen = (d, width = 4.5) => `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" transform="translate(1.6 .9)" fill="none" stroke="${C.ink}" stroke-width="${width * .55}" stroke-linecap="round" stroke-linejoin="round"/>`
const flat = (d, fill = C.pale) => `<path d="${d}" fill="${fill}"/>`

// ---------- Visages, 400 × 400 : même cadre, même regard, pour n'accuser personne ----------

/** Les deux yeux, les sourcils et le nez d'un seul trait, comme une phrase. */
const LOOK = 'M146 172Q166 158 186 170Q196 178 197 204L186 240Q196 250 212 243M214 170Q234 158 254 172'
const eye = (x) => pen(`M${x - 17} 196Q${x} 180 ${x + 17} 196Q${x} 207 ${x - 17} 196Z`, 3.4) + `<circle cx="${x}" cy="194" r="6" fill="${C.ink}"/>`
const face = (o) => `${flat(o.shape)}${o.solid ? flat(o.solid, C.ink) : ''}
  ${pen(o.head ?? 'M120 168C112 226 142 306 200 308C258 306 288 226 280 168')}${eye(166)}${eye(234)}${pen(LOOK)}
  ${pen(o.mouth ?? 'M172 266Q188 270 200 272Q212 270 228 266Q200 288 172 266', 3.8)}
  ${pen(o.neck ?? 'M172 304C172 334 160 344 122 356C84 366 60 382 48 404M228 304C228 334 240 344 278 356C316 366 340 382 352 404')}${(o.lines ?? []).map((d) => pen(d)).join('')}`
const portrait = (o) => `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="${C.paper}"/>${face(o)}</svg>`

const PEOPLE = {
  // Une mèche, un nœud papillon.
  leonce: { shape: 'M40 60H250V404H40Z', solid: 'M200 346L158 326V368ZM200 346L242 326V368Z',
    lines: ['M120 170C108 108 150 70 204 74C262 72 296 116 280 170C276 138 262 120 236 112C214 140 172 146 138 134C128 144 122 156 120 170', 'M236 112C222 104 200 100 184 104'] },
  // Un chignon bas, un rang de perles.
  mathilde: { shape: 'M200 40a160 160 0 1 0 .1 0Z',
    lines: ['M120 176C106 104 152 66 200 66S294 104 280 176C276 132 246 110 200 104C154 110 124 132 120 176', 'M200 66V104', 'M278 176C300 190 304 226 286 246C276 254 268 246 268 236M122 176C100 190 96 226 114 246C124 254 132 246 132 236',
      ...[-3, -2, -1, 0, 1, 2, 3].map((i) => { const x = 200 + i * 17, y = 350 - i * i * 2.4; return `M${x - 5} ${y}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0` })] },
  // Une casquette, une moustache, un tablier.
  anselme: { shape: 'M130 330H270L300 404H100Z M108 132Q112 60 200 58T292 132Z',
    lines: ['M106 138Q108 60 200 58T294 138Q200 108 106 138Z', 'M106 138Q200 128 312 150Q300 120 292 124', 'M152 262Q176 244 200 256Q224 244 248 262Q224 268 200 262Q176 268 152 262', 'M150 348L142 404M250 348L258 404M146 372H254'], mouth: 'M184 280Q200 288 216 280' },
  // Une frange courte, des lunettes rondes, un col.
  jeanne: { shape: 'M150 0H360V300H150Z',
    lines: ['M118 226C92 130 132 66 200 66S308 130 282 226C290 200 286 170 278 152H122C114 170 110 200 118 226', 'M146 152V118M172 152V104M200 152V100M228 152V104M254 152V118', 'M138 196a28 28 0 1 0 56 0a28 28 0 1 0 -56 0M206 196a28 28 0 1 0 56 0a28 28 0 1 0 -56 0M194 192Q200 188 206 192', 'M200 344L160 330L150 366ZM200 344L240 330L250 366Z'] },
}
/** Judith Bastiac un soir de sortie : cheveux courts, une longue boucle d'oreille, un col relevé. */
const judith = (smile) => ({ shape: 'M0 210H400V404H0Z', solid: 'M114 196C88 110 140 58 206 62C282 60 310 122 286 196C284 158 268 136 244 126C204 158 148 150 114 196Z',
  lines: ['M114 196C88 110 140 58 206 62C282 60 310 122 286 196', 'M286 232v26M286 258l-7 16h14ZM114 232v26M114 258l-7 16h14Z', 'M172 330L120 316L104 404M228 330L280 316L296 404'],
  mouth: smile ? 'M166 264Q200 276 234 264Q200 304 166 264' : 'M172 267Q188 272 200 273Q212 272 228 267Q200 290 172 267' })

// ---------- Couverture, 600 × 800 : un recueil très blanc, et la page qui manque ----------

function cover() {
  const lines = (x, y, widths) => widths.map((w, i) => `<rect x="${x}" y="${y + i * 17}" width="${w}" height="3" fill="${C.black}" opacity=".55"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><rect width="600" height="800" fill="${C.paper}"/>
    <g font-family="Titre" text-anchor="middle"><text x="300" y="104" font-size="66" font-style="italic" fill="${C.black}">L'exemplaire</text><text x="300" y="172" font-size="66" font-style="italic" fill="${C.black}">sept</text></g>
    <rect x="270" y="200" width="60" height="2.5" fill="${C.ink}"/>
    ${flat('M92 330H508V624H92Z')}
    <path d="M300 318C262 296 156 292 108 306V596C156 582 262 586 300 608Z" fill="#fffffd"/>${pen('M300 318C262 296 156 292 108 306V596C156 582 262 586 300 608Z', 3.6)}
    <path d="M300 318C338 296 444 292 492 306V596C444 582 338 586 300 608Z" fill="#fffffd"/>${pen('M300 318C338 296 444 292 492 306V596C444 582 338 586 300 608Z', 3.6)}
    ${lines(142, 360, [96, 118, 88, 110, 74])}${lines(142, 466, [112, 90, 116, 68])}
    ${/* Le talon de la page coupée, et le vide derrière. */ ''}<path d="M300 318L322 309V599L300 608Z" fill="${C.ink}"/>
    <text x="408" y="532" text-anchor="middle" font-family="Titre" font-style="italic" font-size="236" fill="${C.ink}">7</text>
    <g font-family="Texte" text-anchor="middle" fill="${C.black}"><text x="300" y="706" font-size="21">tiré à douze exemplaires</text><text x="300" y="752" font-size="14" letter-spacing="2.6">UNE PETITE AFFAIRE DE BASTIAC</text></g></svg>`
}

/** Chaque image, sa taille et son dessin. */
export const PLUME = {
  couverture: { width: 600, height: 800, out: 900, draw: cover },
  ...Object.fromEntries(Object.entries({ ...PEOPLE, bastiac: judith(false), 'bastiac-sourire': judith(true) }).map(([id, o]) => [id, { width: 400, height: 400, out: 240, draw: () => portrait(o) }])),
}
