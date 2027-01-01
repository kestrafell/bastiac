// SPDX-License-Identifier: GPL-3.0-or-later
import { defineConfig } from 'vitest/config'
import { catalogue } from './tools/catalogue.ts'

// « fichier » : tout le jeu en un seul fichier. Sinon, le site : chaque enquête et chaque couverture à part.
export default defineConfig(({ mode }) => {
  const alone = mode === 'fichier'
  return {
    plugins: [catalogue()],
    // Des liens relatifs, pour que dist/ marche depuis n'importe quel dossier.
    base: './',
    build: {
      target: 'safari16.0', modulePreload: false,
      assetsInlineLimit: (path: string) => alone || !path.endsWith('couverture.webp'),
      ...alone && { outDir: 'node_modules/.cache/bastiac-fichier', emptyOutDir: true, rolldownOptions: { output: { codeSplitting: false } } },
    },
    // Les simulations de parties sont longues, et la machine de GitHub est lente.
    test: { include: ['tests/**/*.test.ts'], testTimeout: 120_000 },
  }
})
