// SPDX-License-Identifier: GPL-3.0-or-later
// Fabrique le catalogue à partir des enquêtes. Le jeu ne porte que leurs fiches : chaque enquête est un fichier à part,
// avec ses textes et ses portraits, téléchargé quand on l'ouvre.
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runnerImport, type Plugin } from 'vite'
import type { Case, Entry } from '../engine/rules/types'

const root = fileURLToPath(new URL('..', import.meta.url))
const LIST = JSON.parse(readFileSync(`${root}cases/catalogue.json`, 'utf8')) as { cases: string[]; minis: string[] }

/** Une fiche : de quoi montrer, chercher et compter. Ni carte, ni solution. */
export const entryOf = ({ id, version, news, title, summary, intro, look, colophon, mini, intrigues, suspects }: Case): Entry => ({
  id, version, ...(news && { news }), title, summary, intro, look, colophon: { credits: colophon.credits },
  ...(mini && { mini: { minutes: mini.minutes, level: mini.level } }),
  intrigues: intrigues.map((x) => ({ id: x.id })), suspects: suspects.map(({ name, who }) => ({ name, who })),
})

export async function readCase(folder: string): Promise<Case> {
  const { module } = await runnerImport<Record<string, Case>>(`${root}${folder}/case.ts`, { root, configFile: false, logLevel: 'error' })
  return Object.values(module)[0]
}
export const FOLDERS = [...LIST.cases.map((id) => `cases/${id}`), ...LIST.minis.map((id) => `minis/${id}`)]

export function catalogue(): Plugin {
  const CATALOGUE = 'virtual:catalogue', CASE = 'virtual:enquete/'
  return {
    name: 'bastiac-catalogue',
    resolveId: (id) => id === CATALOGUE || id.startsWith(CASE) ? `\0${id}` : undefined,
    async load(id) {
      if (id === `\0${CATALOGUE}`) {
        for (const folder of FOLDERS) this.addWatchFile(`${root}${folder}/case.ts`)
        const all = await Promise.all(FOLDERS.map(readCase))
        const covers = FOLDERS.map((folder, i) => `import cover${i} from '/${folder}/images/couverture.webp'`).join('\n')
        const entries = all.map((c, i) => `{ ...${JSON.stringify(entryOf(c))}, cover: cover${i}, open: () => import('${CASE}${FOLDERS[i]}') }`)
        return `${covers}\nexport const CASES = [${entries.slice(0, LIST.cases.length).join(',\n')}]\nexport const MINIS = [${entries.slice(LIST.cases.length).join(',\n')}]`
      }
      if (!id.startsWith(`\0${CASE}`)) return undefined
      const folder = id.slice(CASE.length + 1)
      const images = readdirSync(`${root}${folder}/images`).filter((x) => x.endsWith('.webp') && x !== 'couverture.webp')
      return `import * as all from '/${folder}/case.ts'\n${images.map((x, i) => `import image${i} from '/${folder}/images/${x}'`).join('\n')}
export const enquete = Object.values(all)[0]
export const images = { ${images.map((x, i) => `${JSON.stringify(x.replace('.webp', ''))}: image${i}`).join(', ')} }
export const url = import.meta.url`
    },
  }
}
