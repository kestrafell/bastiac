// SPDX-License-Identifier: GPL-3.0-or-later
// Dessine chaque esquisse en image, et celles du jeu à leur place : node maquettes/render.cjs
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const { dirname } = require('node:path')
const { chromium } = require('playwright')

/** Les images du jeu : une couverture entière, et des visages cadrés tous pareil. */
const GAME = { 'loin-manoir': 'cases/manoir/images/couverture', bastiac: 'engine/ui/images/bastiac', 'bastiac-sourire': 'engine/ui/images/bastiac-sourire' }
for (const id of ['solange', 'victor', 'irene', 'basile', 'nadia']) GAME[id] = `cases/manoir/images/${id}`
const FACE = { x: 100, y: 112, width: 400, height: 400 }

/** Une partie de l'écran, à la bonne largeur, en webp. */
const webp = async (page, clip, size, quality = .68) => {
  const png = (await page.screenshot({ clip })).toString('base64')
  return page.evaluate(async ([data, width, quality]) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = Object.assign(document.createElement('canvas'), { width, height: image.height * width / image.width })
    const context = canvas.getContext('2d')
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', quality).split(',')[1]
  }, [png, size, quality])
}

const fontFace = (name, file, more = '') => `@font-face{font-family:${name};${more}src:url(data:font/woff2;base64,${readFileSync(`${__dirname}/${file}`, 'base64')})}`

;(async () => {
  const { DRAWINGS } = await import('./drawings.mjs')
  const { ROMAN } = await import('./roman.mjs')
  const { AFFICHE } = await import('./affiche.mjs')
  const { PAPIER } = await import('./papier.mjs')
  const { PLUME } = await import('./plume.mjs')
  const plumeFonts = fontFace('Titre', '../engine/ui/fonts/eb-garamond-latin-400-italic.woff2', 'font-style:italic;') + fontFace('Texte', '../engine/ui/fonts/eb-garamond-latin-500-normal.woff2')
  const { TIRAGE } = await import('./tirage.mjs')
  const tirageFonts = fontFace('Titre', '../engine/ui/fonts/grand-hotel-latin-400-normal.woff2') + fontFace('Texte', '../engine/ui/fonts/atkinson-hyperlegible-latin-700-normal.woff2')
  const { POCHETTE } = await import('./pochette.mjs')
  const pochetteFonts = fontFace('Neon', 'fonts/monoton-latin-400-normal.woff2') + fontFace('Texte', '../engine/ui/fonts/jost-latin-600-normal.woff2')
  const { ECRAN } = await import('./ecran.mjs')
  const ecranFonts = fontFace('Titre', '../engine/ui/fonts/jetbrains-mono-latin-700-normal.woff2', 'font-weight:700;')
  const { CRAIE } = await import('./craie.mjs')
  const craieFonts = fontFace('Titre', '../engine/ui/fonts/playwrite-fr-moderne-latin-400-normal.woff2') + fontFace('Texte', '../engine/ui/fonts/atkinson-hyperlegible-latin-700-normal.woff2')
  const papierFonts = fontFace('Titre', '../engine/ui/fonts/caprasimo-latin-400-normal.woff2') + fontFace('Texte', '../engine/ui/fonts/atkinson-hyperlegible-latin-700-normal.woff2')
  const afficheFonts = fontFace('Titre', '../engine/ui/fonts/limelight-latin-400-normal.woff2') + fontFace('Texte', '../engine/ui/fonts/jost-latin-600-normal.woff2')
  const romanFonts = fontFace('Titre', '../engine/ui/fonts/playfair-display-latin-900-normal.woff2', 'font-weight:900;')
    + fontFace('Texte', '../engine/ui/fonts/libre-baskerville-latin-700-normal.woff2') + fontFace('Texte', 'fonts/libre-baskerville-latin-400-italic.woff2', 'font-style:italic;')
  const font = readFileSync(`${__dirname}/../engine/ui/fonts/gloock-latin-400-normal.woff2`, 'base64')
  mkdirSync(`${__dirname}/images`, { recursive: true })
  const browser = await chromium.launch()
  // « Le bief » est un poche des années 90, « L'heure de trop » une affiche des années 30.
  const paint = (id, fonts, images) => {
    const folder = `${__dirname}/../${id}/images`
    mkdirSync(folder, { recursive: true })
    return Object.entries(images).map(async ([name, { width, height, out, draw }]) => {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1.5 })
      await page.setContent(`<style>${fonts}body{margin:0}svg{display:block}</style>${draw()}`)
      await page.evaluate(() => Promise.all([document.fonts.ready, window.done]))
      writeFileSync(`${folder}/${name}.webp`, await webp(page, undefined, out, .8), 'base64')
    })
  }
  const painted = [...paint('cases/disque', pochetteFonts, POCHETTE), ...paint('cases/clarte', ecranFonts, ECRAN), ...paint('cases/ecluse', romanFonts, ROMAN), ...paint('cases/levant', afficheFonts, AFFICHE), ...paint('minis/galette', papierFonts, PAPIER), ...paint('minis/faute', craieFonts, CRAIE), ...paint('minis/sept', plumeFonts, PLUME), ...paint('minis/danse', tirageFonts, TIRAGE)]
  await Promise.all(Object.entries(DRAWINGS).map(async ([name, draw]) => {
    const page = await browser.newPage({ viewport: { width: 600, height: 800 }, deviceScaleFactor: 1.5 })
    // Le grain du papier mange un peu le trait, comme sous une vraie mine.
    await page.setContent(`<style>@font-face{font-family:Gloock;src:url(data:font/woff2;base64,${font})}body{margin:0}svg{display:block}</style><svg width="600" height="800" viewBox="0 0 600 800"><defs>
      <filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="t"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -.42" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>
      <rect width="600" height="800" fill="#f4f0e7"/><g filter="url(#g)" fill="none" stroke-linecap="round" stroke-linejoin="round">${draw()}</g></svg>`)
    await page.evaluate(() => document.fonts.ready)
    writeFileSync(`${__dirname}/images/${name}.webp`, await webp(page, undefined, 900), 'base64')
    if (GAME[name]) {
      const path = `${__dirname}/../${GAME[name]}.webp`
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, await (name.startsWith('loin') ? webp(page, undefined, 900) : webp(page, FACE, 240)), 'base64')
    }
  }))
  await Promise.all(painted)
  await browser.close()
})()
