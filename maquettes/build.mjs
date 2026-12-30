// SPDX-License-Identifier: GPL-3.0-or-later
// Range la maquette dans un seul fichier : node maquettes/build.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
const read = (name, as = 'utf8') => readFileSync(new URL(name, import.meta.url), as)
const FONTS = [['Gloock', 'gloock-latin-400', 400], ['Atkinson Hyperlegible', 'atkinson-hyperlegible-latin-400', 400], ['Atkinson Hyperlegible', 'atkinson-hyperlegible-latin-700', 700]]
const css = FONTS.map(([name, file, weight]) => `@font-face{font-family:"${name}";font-weight:${weight};src:url(data:font/woff2;base64,${read(`fonts/${file}-normal.woff2`, 'base64')})}`).join('\n')
const images = Object.fromEntries(readdirSync(new URL('images/', import.meta.url)).map((name) => [name.replace('.webp', ''), `data:image/webp;base64,${read(`images/${name}`, 'base64')}`]))
writeFileSync(new URL('bibliotheque.html', import.meta.url), read('page.html').replace('/*FONTS*/', () => css).replace('/*IMAGES*/', () => JSON.stringify(images)))
