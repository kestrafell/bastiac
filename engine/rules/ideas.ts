// SPDX-License-Identifier: GPL-3.0-or-later
/** Une idée d'enquête. Chaque ligne peut rester vide : quelqu'un d'autre la complétera. */
export const FIELDS = {
  title: 'Titre', place: 'Où et quand', victim: 'Ce qui est arrivé', suspects: 'Les personnes', lie: 'Ce qui trompe',
} as const
/** Les noms d'avant, dans les idées déjà partagées. */
const OLD: Partial<Record<Field, string>> = { victim: 'La victime', suspects: 'Les suspects', lie: 'Le mensonge' }
export type Field = keyof typeof FIELDS
export type Idea = Record<Field, string>

export const NAMES = Object.keys(FIELDS) as Field[]
export const LONGEST = 300
export const longest = (field: Field): number => field === 'title' ? 80 : LONGEST
const HEAD = 'Idée d\'enquête pour Bastiac'
const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim().slice(0, LONGEST)

export const emptyIdea = (): Idea => ({ title: '', place: '', victim: '', suspects: '', lie: '' })

/** Le même texte sert à copier une idée, à l'envoyer et à la ranger dans `ideas/`. */
export const ideaToText = (idea: Idea): string =>
  [HEAD, ...NAMES.map((x) => `${FIELDS[x]} : ${oneLine(idea[x])}`.trim())].join('\n')

/** Ce qui manque avant de proposer une idée à tous. Vide : elle est prête. */
export const notReady = (idea: Idea): Field[] => NAMES.filter((x) => {
  const size = [...oneLine(idea[x])].length
  return size < 3 || size > longest(x)
})

/** Relit une idée reçue, même entourée d'autres phrases. Rien de reconnu, ou tout est vide : rien. */
export function textToIdea(text: string): Idea | undefined {
  const idea = emptyIdea()
  for (const line of text.split(/\r?\n/)) {
    const [, name, value] = /^\s*([^:]+?)\s*:(.*)$/.exec(line) ?? []
    const said = name?.replace(/\s+/g, ' ').toLowerCase()
    const field = NAMES.find((x) => [FIELDS[x], OLD[x]].some((y) => y !== undefined && y.toLowerCase() === said))
    if (field) idea[field] = oneLine(value)
  }
  return NAMES.some((x) => idea[x]) ? idea : undefined
}
