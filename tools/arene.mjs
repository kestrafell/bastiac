// SPDX-License-Identifier: GPL-3.0-or-later
// Des joueurs simulés aux profils variés jouent toutes les parties : npm run arene [-- essais par partie, puis « ecluse » ou « levant »]
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const { module } = await runnerImport(`${root}tests/arene.ts`, { root, configFile: false, logLevel: 'error' })
module.arene(Number(process.argv[2]) || 60, process.argv[3])
