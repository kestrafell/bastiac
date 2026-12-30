// SPDX-License-Identifier: GPL-3.0-or-later
// « La faute » : de la craie sur un tableau noir. Des traits qui accrochent, et du doigt pour estomper.

const C = { board: '#24382f', white: '#f3f1e6', yellow: '#f2d479', red: '#ec7f70', blue: '#9cc7e0', orange: '#eba063', green: '#a4d08f', brown: '#c79a76' }
const defs = `<defs>
  <filter id="craie" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="5" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5.5 0 0 0 -1.9" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
  <filter id="flou" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".6 .16" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -.75" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="2"/><feComposite in2="m" operator="in"/></filter>
  <filter id="trace" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .012" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.5 -.62"/></filter></defs>`
const line = (d, color = C.white, width = 6) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
/** Le tableau repasse par-dessus : ce que cache une casquette ou un chignon ne se voit pas. */
const hide = (d) => `<path d="${d}" fill="${C.board}"/>`
/** Un aplat frotté du plat de la craie. */
const rub = (d, color, opacity = .5) => `<path d="${d}" fill="${color}" opacity="${opacity}" filter="url(#flou)"/>`
const chalk = (inner) => `<g filter="url(#craie)">${inner}</g>`
const board = (w, h) => `<rect width="${w}" height="${h}" fill="${C.board}"/><rect width="${w}" height="${h}" filter="url(#trace)" opacity=".3"/>`

// ---------- Visages, 400 × 400 : même cadre, même regard, pour n'accuser personne ----------

const HEAD = 'M200 92C262 92 284 138 282 196C280 262 246 304 200 304C154 304 120 262 118 196C116 138 138 92 200 92Z'
const eye = (x) => `<circle cx="${x}" cy="196" r="6.5" fill="${C.board}"/>` + line(`M${x - 17} 188q17-13 34 0`, C.board, 5)
const face = (o) => `<path d="${HEAD}" fill="${o.skin ?? '#e9c3a0'}" opacity=".62"/>${rub(HEAD, o.skin ?? '#e9c3a0', .8)}
  ${chalk(`${line(o.clothes ?? 'M164 304V328C96 336 62 360 48 404M236 304V328C304 336 338 360 352 404')}
    ${line(HEAD)}${o.ears === false ? '' : line('M117 188c-20-6-22 38 4 42M283 188c20-6 22 38-4 42', C.white, 5)}
    ${eye(166)}${eye(234)}${line('M146 170q18-11 36-2M254 170q-18-11-36-2', o.brow ?? o.hair, 7)}
    ${line('M202 204q-15 28-11 37q9 8 20 1', '#a5673f', 5)}
    ${line(o.mouth ?? 'M176 268q24 12 48 0', '#d9503f', 7)}`)}${o.over ? hide(o.over) : ''}${o.rubs ?? ''}${chalk(o.lines ?? '')}`
const portrait = (o) => `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">${defs}${board(400, 400)}${face(o)}</svg>`

const PEOPLE = {
  armand: { hair: C.white, over: 'M116 180C104 110 150 74 206 78C262 74 298 112 284 180C274 140 250 122 200 122S128 142 116 180Z',
    rubs: rub('M116 180C104 110 150 74 206 78C262 74 298 112 284 180C274 140 250 122 200 122S128 142 116 180Z', C.white, .55) + rub('M70 372Q200 316 330 372L352 404H48Z', C.blue, .4),
    lines: line('M116 180C104 110 150 74 206 78C262 74 298 112 284 180', C.white) + line('M140 178h52v36h-52zM208 178h52v36h-52zM192 190h16', '#8a5a12', 5)
      + line('M168 254q32-16 64 0', '#fffefa', 12) + line('M168 330l32 26 32-26M200 356l-12 46M200 356l12 46', C.red, 6) },
  suzanne: { hair: C.brown, brow: '#6b4326', over: 'M114 180C92 118 144 70 200 70S308 118 286 180Q200 90 114 180Z',
    rubs: rub('M114 214C92 118 144 70 200 70S308 118 286 214C274 160 250 136 200 132S126 160 114 214Z', C.brown, .75) + rub('M116 150Q200 60 284 150Q200 112 116 150Z', C.blue, .7) + rub('M130 336L160 404H240L270 336Q200 352 130 336Z', C.white, .45),
    lines: line('M114 214C92 118 144 70 200 70S308 118 286 214M116 150Q200 104 284 150', C.brown) + line('M112 150Q200 58 288 150M284 146l26-16M284 150l28 10', C.blue)
      + line('M130 336L160 404M270 336L240 404M150 350q50 20 100 0', C.white, 5) },
  octave: { hair: C.brown, brow: '#6b4326', over: 'M108 138Q112 66 200 64T292 138Q200 112 108 138Z', skin: '#e8b08d',
    rubs: rub('M108 138Q112 66 200 64T292 138Q200 112 108 138Z', C.blue, .75) + rub('M70 372Q200 316 330 372L352 404H48Z', C.blue, .5),
    lines: line('M108 138Q112 66 200 64T292 138Q200 112 108 138ZM112 138Q200 160 288 138', C.blue) + line('M184 92h32v18h-32z', C.yellow, 5)
      + line('M154 252q24-14 46 0q22-14 46 0', '#6b4326', 10) + line('M92 344L232 404M120 340L262 400', C.yellow, 5) },
  raoul: { hair: C.brown, brow: '#6b4326', over: 'M118 176C110 118 142 86 168 88C240 70 292 112 282 176C270 146 246 136 178 124C142 126 126 150 118 176Z',
    rubs: rub('M118 176C110 118 142 86 168 88C240 70 292 112 282 176C270 146 246 136 178 124C142 126 126 150 118 176Z', C.brown, .6) + rub('M70 372Q200 316 330 372L352 404H48Z', C.green, .4),
    lines: line('M118 176C110 118 142 86 168 88C240 70 292 112 282 176M178 124C214 134 260 132 282 176M178 124C142 126 126 150 118 176', C.brown)
      + line('M160 330L200 404L240 330M160 330l-22 34 26 8M240 330l22 34-26 8', C.green, 5) + line('M108 362l26 18M108 370l26 18M108 378l26 18', C.blue, 4) + line('M116 360l26 18', C.red, 4) },
}
/** Judith Bastiac un matin de juin : cheveux relevés, boucles jaunes, un foulard. */
const judith = (smile) => ({ hair: C.orange, brow: '#b05a24', skin: '#f3d3b8',
  over: 'M110 210C92 118 146 74 200 74S308 118 290 210C280 160 262 144 232 134C200 160 146 160 110 210Z',
  rubs: rub('M110 210C92 118 146 74 200 74S308 118 290 210C280 160 262 144 232 134C200 160 146 160 110 210Z', C.orange, .85) + rub('M166 88C150 46 176 24 204 26S254 50 236 88Z', C.orange, .85) + rub('M150 326Q200 356 250 326L262 352Q200 384 138 352Z', C.red, .7),
  lines: line('M110 210C92 118 146 74 200 74S308 118 290 210M110 210C146 160 200 160 232 134C262 144 280 160 290 210M166 82C150 46 176 24 204 26S254 50 236 82M182 66q20-26 38-4', C.orange)
    + line('M150 326Q200 356 250 326L262 352Q200 384 138 352Z', C.red, 5) + `<circle cx="112" cy="246" r="8" fill="${C.yellow}"/><circle cx="288" cy="246" r="8" fill="${C.yellow}"/>`,
  mouth: smile ? 'M168 262q32 26 64 0q-32 8-64 0' : 'M178 270q22 3 44 0' })

// ---------- Couverture, 600 × 800 : le tableau du matin, et une enveloppe ouverte ----------

function cover() {
  const steam = [250, 300, 350].map((x, i) => line(`M${x} ${404 - i % 2 * 8}q-18-18 0-36t0-36`, C.blue, 5)).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">${defs}${board(600, 800)}
    ${chalk(`<text x="300" y="70" text-anchor="middle" font-family="Titre" font-size="27" fill="${C.white}">Mardi 19 juin 1962</text>`)}
    ${chalk(`<text x="300" y="232" text-anchor="middle" font-family="Titre" font-size="88" fill="${C.white}">La faute</text>${line('M352 270q20-14 38 0t38 0 38 0 38 0', C.red, 8)}`)}
    ${rub('M120 470L300 372L480 470V672H120Z', C.yellow, .3)}${rub('M176 430H424V560L300 610L176 560Z', C.white, .55)}
    ${chalk(`${steam}
      ${line('M120 470V672H480V470M120 470L176 440M480 470L424 440M120 672L264 566M480 672L336 566M120 470L300 598L480 470', C.yellow, 7)}
      ${line('M176 510V424H424V510', C.white, 6)}${[452, 474, 496].map((y, i) => line(`M202 ${y}q12-8 24 0t24 0 24 0 24 0 24 0${i === 2 ? '' : ' 24 0 24 0'}`, C.white, 4)).join('')}`)}
    ${/* La rigole, une craie rouge et une éponge. */ ''}<rect y="744" width="600" height="56" fill="#9a6b3c"/><rect y="744" width="600" height="7" fill="#c08f5a"/><rect y="792" width="600" height="8" fill="#5c3d1e"/>
    <rect x="84" y="732" width="74" height="13" rx="4" fill="${C.red}"/><rect x="176" y="733" width="46" height="12" rx="4" fill="${C.white}"/><path d="M430 744q-8-34 16-36h74q22 4 14 36z" fill="${C.yellow}"/>
    <text x="300" y="779" text-anchor="middle" font-family="Texte" font-size="15" letter-spacing="2.6" fill="#fffefa">UNE PETITE AFFAIRE DE BASTIAC</text></svg>`
}

/** Chaque image, sa taille et son dessin. */
export const CRAIE = {
  couverture: { width: 600, height: 800, out: 900, draw: cover },
  ...Object.fromEntries(Object.entries({ ...PEOPLE, bastiac: judith(false), 'bastiac-sourire': judith(true) }).map(([id, o]) => [id, { width: 400, height: 400, out: 240, draw: () => portrait(o) }])),
}
