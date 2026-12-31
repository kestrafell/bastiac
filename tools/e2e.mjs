// SPDX-License-Identifier: GPL-3.0-or-later
// Sert dist/ sur un port libre et y lance chaque tests/e2e/*.cjs, tous à la fois.
// « npm run e2e acces » ne lance que les fichiers dont le nom contient « acces ».
import { spawn } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { preview } from 'vite'

// Les machines de GitHub sont deux à trois fois plus lentes que les nôtres.
const TIMEOUT_MS = process.env.CI ? 300_000 : 90_000
const root = fileURLToPath(new URL('..', import.meta.url))
const folder = `${root}tests/e2e/`
const files = readdirSync(folder).filter((name) => name.endsWith('.cjs') && name.includes(process.argv[2] ?? ''))

const server = await preview({ root, logLevel: 'warn', preview: { host: '127.0.0.1', port: 0, open: false } })
const base = `http://127.0.0.1:${server.httpServer.address().port}/`

const run = (file) => new Promise((resolve) => {
  const child = spawn(process.execPath, [folder + file], {
    stdio: 'inherit', env: { ...process.env, BASE_URL: base }, signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  child.on('error', (error) => { console.error(`${file} : ${error.message}`); resolve(false) })
  child.on('exit', (code) => resolve(code === 0))
})

const results = await Promise.all(files.map(run))
await server.close()
process.exit(files.length > 0 && results.every(Boolean) ? 0 : 1)
