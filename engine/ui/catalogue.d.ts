// SPDX-License-Identifier: GPL-3.0-or-later
/** Fabriqué par tools/catalogue.ts. */
declare module 'virtual:catalogue' {
  type Listed = import('../rules/types').Entry & {
    cover: string
    /** Télécharge l'enquête : ses textes et ses portraits, en un fichier. `url` : son adresse. */
    open: () => Promise<{ enquete: import('../rules/types').Case; images: Record<string, string>; url: string }>
  }
  export const CASES: Listed[]
  export const MINIS: Listed[]
}
