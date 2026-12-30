// SPDX-License-Identifier: GPL-3.0-or-later
// Dessine chaque esquisse en image : node maquettes/render.cjs
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const { chromium } = require('playwright')
;(async () => {
  const { DRAWINGS } = await import('./drawings.mjs')
  const font = readFileSync(`${__dirname}/fonts/gloock-latin-400-normal.woff2`, 'base64')
  mkdirSync(`${__dirname}/images`, { recursive: true })
  const browser = await chromium.launch()
  await Promise.all(Object.entries(DRAWINGS).map(async ([name, draw]) => {
    const page = await browser.newPage({ viewport: { width: 600, height: 800 }, deviceScaleFactor: 1.5 })
    // Le grain du papier mange un peu le trait, comme sous une vraie mine.
    await page.setContent(`<style>@font-face{font-family:Gloock;src:url(data:font/woff2;base64,${font})}body{margin:0}svg{display:block}</style><svg width="600" height="800" viewBox="0 0 600 800"><defs>
      <filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="t"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -.42" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>
      <rect width="600" height="800" fill="#f4f0e7"/><g filter="url(#g)" fill="none" stroke-linecap="round" stroke-linejoin="round">${draw()}</g></svg>`)
    await page.evaluate(() => document.fonts.ready)
    const png = (await page.screenshot()).toString('base64')
    const webp = await page.evaluate(async (data) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height })
      canvas.getContext('2d').drawImage(image, 0, 0)
      return canvas.toDataURL('image/webp', .68).split(',')[1]
    }, png)
    writeFileSync(`${__dirname}/images/${name}.webp`, webp, 'base64')
  }))
  await browser.close()
})()
