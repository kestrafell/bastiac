import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Des liens relatifs, pour que dist/ marche depuis n'importe quel dossier.
  base: './',
  // Images et polices voyagent dans le code : le jeu en un seul fichier les a donc aussi.
  build: { target: 'safari16.0', modulePreload: false, assetsInlineLimit: () => true },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30_000 },
})
