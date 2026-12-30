// SPDX-License-Identifier: GPL-3.0-or-later
// Dessine chaque esquisse en image, et celles du jeu à leur place : node maquettes/render.cjs
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const { dirname } = require('node:path')
const { chromium } = require('playwright')

/** Les images du jeu : une couverture entière, et des visages cadrés tous pareil. */
const GAME = { 'loin-manoir': 'cases/manoir/images/couverture', bastiac: 'engine/ui/images/bastiac', 'bastiac-sourire': 'engine/ui/images/bastiac-sourire' }
for (const id of ['solange', 'victor', 'irene', 'basile', 'nadia']) GAME[id] = `cases/manoir/images/${id}`
GAME['loin-ecluse'] = 'cases/ecluse/images/couverture'
for (const id of ['odile', 'theo', 'raymond', 'helene', 'denis']) GAME[id] = `cases/ecluse/images/${id}`
for (const id of ['bastiac', 'bastiac-sourire']) GAME[`bief-${id}`] = `cases/ecluse/images/${id}`
const FACE = { x: 100, y: 112, width: 400, height: 400 }

;(async () => {
  const { DRAWINGS } = await import('./drawings.mjs')
  const font = readFileSync(`${__dirname}/../engine/ui/fonts/gloock-latin-400-normal.woff2`, 'base64')
  mkdirSync(`${__dirname}/images`, { recursive: true })
  const browser = await chromium.launch()
  await Promise.all(Object.entries(DRAWINGS).map(async ([name, draw]) => {
    const page = await browser.newPage({ viewport: { width: 600, height: 800 }, deviceScaleFactor: 1.5 })
    // Le grain du papier mange un peu le trait, comme sous une vraie mine.
    await page.setContent(`<style>@font-face{font-family:Gloock;src:url(data:font/woff2;base64,${font})}body{margin:0}svg{display:block}</style><svg width="600" height="800" viewBox="0 0 600 800"><defs>
      <filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="t"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -.42" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>
      <rect width="600" height="800" fill="${draw.paper ?? '#f4f0e7'}"/><g filter="url(#g)" fill="none" stroke-linecap="round" stroke-linejoin="round">${draw()}</g></svg>`)
    await page.evaluate(() => document.fonts.ready)
    const webp = async (clip, size) => {
      const png = (await page.screenshot({ clip })).toString('base64')
      return page.evaluate(async ([data, width]) => {
        const image = new Image()
        image.src = `data:image/png;base64,${data}`
        await image.decode()
        const canvas = Object.assign(document.createElement('canvas'), { width, height: image.height * width / image.width })
        const context = canvas.getContext('2d')
        context.imageSmoothingQuality = 'high'
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        return canvas.toDataURL('image/webp', .68).split(',')[1]
      }, [png, size])
    }
    writeFileSync(`${__dirname}/images/${name}.webp`, await webp(undefined, 900), 'base64')
    if (GAME[name]) {
      const path = `${__dirname}/../${GAME[name]}.webp`
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, await (name.startsWith('loin') ? webp(undefined, 900) : webp(FACE, 240)), 'base64')
    }
  }))
  await browser.close()
})()
