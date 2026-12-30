import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Des liens relatifs, pour que dist/ marche depuis n'importe quel dossier.
  base: './',
  build: { target: 'safari16.0', modulePreload: false },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30_000 },
})
