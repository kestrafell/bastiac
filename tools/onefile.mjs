// SPDX-License-Identifier: GPL-3.0-or-later
// Range tout le jeu dans un seul fichier, à ouvrir ou à envoyer : node tools/onefile.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const dist = new URL('../dist/', import.meta.url)
const assets = readdirSync(new URL('assets/', dist))
const read = (end) => readFileSync(new URL(`assets/${assets.find((name) => name.endsWith(end))}`, dist), 'utf8')
const js = read('.js').replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')
const html = readFileSync(new URL('index.html', dist), 'utf8')
  .replace(/\s*<link rel="stylesheet"[^>]*>/, '')
  .replace(/\s*<script[^>]*><\/script>/, '')
  .replace('</head>', () => `<style>${read('.css')}</style>\n</head>`)
  .replace('</body>', () => `<script type="module">${js}</script>\n</body>`)
writeFileSync(new URL('bastiac-prototype.html', dist), html)
