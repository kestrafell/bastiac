// SPDX-License-Identifier: GPL-3.0-or-later
// npm run editions : enregistre le numéro et l'empreinte de chaque enquête.
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const { module } = await runnerImport(`${root}tools/editions.ts`, { root, configFile: false, logLevel: 'error' })
await module.record()
