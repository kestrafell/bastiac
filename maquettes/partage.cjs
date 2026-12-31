// SPDX-License-Identifier: GPL-3.0-or-later
// L'icône, l'image d'aperçu des liens et la vignette du site du studio : node maquettes/partage.cjs [dossier de la vignette]
const { readFileSync } = require('node:fs')
const { chromium } = require('playwright')

const root = `${__dirname}/..`
const data = (file, type) => `data:${type};base64,${readFileSync(`${root}/${file}`).toString('base64')}`
const image = (file) => data(`${file}.webp`, 'image/webp')
const font = readFileSync(`${root}/engine/ui/style.css`, 'utf8').match(/url\("?\.?\/?(fonts\/gloock[^")]*)/i)[1]
const covers = ['cases/manoir', 'cases/ecluse', 'cases/levant', 'minis/danse'].map((x) => image(`${x}/images/couverture`))
const style = `@font-face{font-family:Gloock;src:url(${data(`engine/ui/${font}`, 'font/woff2')})}
*{margin:0;box-sizing:border-box}body{background:#2b2a30;color:#f4efe6;font-family:Gloock;overflow:hidden;position:relative;height:100vh}
h1{font-weight:400;text-align:center;line-height:1}
.c{position:absolute;box-shadow:0 10px 26px #0008;border-radius:6px}`

/** Les couvertures en éventail, sous le nom du jeu. */
const fan = (width, height, size, top, shown, share) => `<style>${style}</style><h1 style="font-size:${size}px;padding-top:${size * .3}px">Bastiac</h1>${shown.map((src, i) => {
  const middle = (shown.length - 1) / 2
  const w = width * share
  return `<img class="c" src="${src}" style="width:${w}px;left:${width / 2 + (i - middle) * w * 1.03 - w / 2}px;top:${top + Math.abs(i - middle) * height * .02}px;transform:rotate(${(i - middle) * 3}deg)">`
}).join('')}`

;(async () => {
  const browser = await chromium.launch()
  const shot = async (width, height, html, options) => {
    const page = await browser.newPage({ viewport: { width, height } })
    await page.setContent(html)
    await page.evaluate(() => Promise.all([document.fonts.ready, ...Array.from(document.images, (x) => x.decode())]))
    await page.screenshot(options)
  }
  await shot(1200, 630, fan(1200, 630, 130, 205, covers, .22), { path: `${root}/public/partage.jpg`, type: 'jpeg', quality: 84 })
  await shot(180, 180, `<style>${style}</style><h1 style="font-size:150px;padding-top:12px">B</h1>`, { path: `${root}/public/icone.png` })
  if (process.argv[2]) await shot(960, 720, fan(960, 720, 150, 235, covers.slice(1), .295), { path: `${process.argv[2]}/bastiac.png` })
  await browser.close()
})()
