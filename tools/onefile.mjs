// SPDX-License-Identifier: GPL-3.0-or-later
// Finit dist/ : le jeu en un seul fichier, à ouvrir ou à envoyer, et de quoi jouer sans connexion sur le site.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const dist = new URL('../dist/', import.meta.url)
const alone = new URL('../node_modules/.cache/bastiac-fichier/', import.meta.url)
const assets = readdirSync(new URL('assets/', alone))
const read = (end) => readFileSync(new URL(`assets/${assets.find((name) => name.endsWith(end))}`, alone), 'utf8')
const js = read('.js').replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')
const html = readFileSync(new URL('index.html', alone), 'utf8')
  .replace(/\s*<!-- Propre au site[\s\S]*?<!-- Fin -->/, '\n<link rel="icon" href="data:,">')
  .replace(/\s*<link rel="stylesheet"[^>]*>/, '')
  .replace(/\s*<script[^>]*><\/script>/, '')
  .replace('</head>', () => `<style>${read('.css')}</style>\n</head>`)
  .replace('</body>', () => `<script type="module">${js}</script>\n</body>`)
writeFileSync(new URL('bastiac-prototype.html', dist), html)

// Les fichiers que la page appelle elle-même, et ceux que les enquêtes partagent. Les enquêtes n'en font pas partie.
const page = readFileSync(new URL('index.html', dist), 'utf8')
const shared = readdirSync(new URL('assets/', dist)).filter((x) => x.endsWith('.js'))
  .flatMap((x) => [...readFileSync(new URL(`assets/${x}`, dist), 'utf8').matchAll(/(?:from|import)\s*"\.\/([\w.-]+\.js)"/g)].map((y) => `./assets/${y[1]}`))
const shell = [...new Set([...[...page.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((x) => x[1]), ...shared])]
writeFileSync(new URL('sw.js', dist), readFileSync(new URL('sw.js', import.meta.url), 'utf8')
  .replace('__VERSION__', shell.map((x) => x.replace(/^.*-|\.\w+$/g, '')).join('-'))
  .replace('__FILES__', JSON.stringify(['./', ...shell])))
