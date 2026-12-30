// SPDX-License-Identifier: GPL-3.0-or-later
/** Une idée d'enquête. Chaque ligne peut rester vide : quelqu'un d'autre la complétera. */
export const FIELDS = {
  title: 'Titre', place: 'Où et quand', victim: 'La victime', suspects: 'Les suspects', lie: 'Le mensonge',
} as const
export type Field = keyof typeof FIELDS
export type Idea = Record<Field, string>

export const NAMES = Object.keys(FIELDS) as Field[]
export const LONGEST = 300
const HEAD = 'Idée d\'enquête pour Bastiac'
const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim().slice(0, LONGEST)

export const emptyIdea = (): Idea => ({ title: '', place: '', victim: '', suspects: '', lie: '' })

/** Le même texte sert à copier une idée, à l'envoyer et à la ranger dans `ideas/`. */
export const ideaToText = (idea: Idea): string =>
  [HEAD, ...NAMES.map((x) => `${FIELDS[x]} : ${oneLine(idea[x])}`.trim())].join('\n')

/** Relit une idée reçue, même entourée d'autres phrases. Rien de reconnu, ou tout est vide : rien. */
export function textToIdea(text: string): Idea | undefined {
  const idea = emptyIdea()
  for (const line of text.split(/\r?\n/)) {
    const [, name, value] = /^\s*([^:]+?)\s*:(.*)$/.exec(line) ?? []
    const field = NAMES.find((x) => FIELDS[x].toLowerCase() === name?.replace(/\s+/g, ' ').toLowerCase())
    if (field) idea[field] = oneLine(value)
  }
  return NAMES.some((x) => idea[x]) ? idea : undefined
}

const DRAW: Record<Exclude<Field, 'title'>, string[]> = {
  place: [
    'Un phare breton, hiver 1962, trois jours sans relève', 'Un studio de radio, une nuit de 1958, pendant le direct',
    'Un hôtel de cure fermé pour la saison, octobre 1926', 'Un chapiteau de cirque sous la pluie, été 1971',
    'Un refuge de montagne, le 31 décembre 1983', 'L\'imprimerie d\'un journal, la nuit avant une élection, 1953',
    'Un opéra de province, soir de première, 1899', 'Une base polaire, la dernière semaine de soleil, 1975',
    'Un marché aux fleurs, à cinq heures du matin, 1966', 'Un jardin botanique, une nuit de canicule, 1976',
  ],
  victim: [
    'Un collectionneur qui n\'ouvrait jamais ses caisses', 'La seule personne qui savait lire le vieux registre',
    'Un professeur de chant que ses élèves remerciaient trop', 'Un assureur venu constater un vol qui n\'avait pas eu lieu',
    'Une voyante qui avait annoncé la date de sa mort', 'Un inspecteur des impôts en vacances',
    'Un héritier revenu après vingt ans', 'Un gardien, trouvé dans la seule pièce qui lui était interdite',
    'Une romancière dont le dernier manuscrit a disparu', 'Un arbitre, la veille de la finale',
  ],
  suspects: [
    'Un accordeur, une pharmacienne, deux frères fâchés, une stagiaire', 'Un facteur, une veuve, un apprenti, une cuisinière, un notaire',
    'Une plongeuse, un curé, un photographe, une institutrice, un cousin', 'Un garagiste, une championne, son entraîneur, un médecin, une voisine',
    'Une traductrice, un horloger, un ancien associé, une nièce, un veilleur', 'Un dompteur, une couturière, un banquier, une ouvreuse, un étudiant',
    'Une météorologue, un cuisinier, un géologue, une pilote, un radio', 'Un sculpteur, son modèle, une galeriste, un encadreur, un livreur',
  ],
  lie: [
    'Deux personnes jurent avoir vu la même lumière, depuis deux endroits différents', 'Un objet a été remplacé par sa copie',
    'Un animal aurait dû faire du bruit, et n\'en a pas fait', 'Quelqu\'un décrit une pièce où il dit n\'être jamais entré',
    'Il ne faisait pas le même temps des deux côtés de la colline', 'Une photo porte la date du mauvais jour',
    'Quelqu\'un emploie un mot qu\'il ne devrait pas connaître', 'Une porte ne ferme que de l\'extérieur',
    'Personne n\'a pensé à vérifier l\'heure de la marée', 'La lettre a été écrite avec un stylo acheté après sa date',
  ],
}
export const canDraw = (field: Field): field is keyof typeof DRAW => field in DRAW

/** Une autre proposition que celle déjà écrite. */
export function drawField(field: keyof typeof DRAW, before: string, rng: () => number): string {
  const others = DRAW[field].filter((x) => x !== before)
  return others[Math.floor(rng() * others.length)]
}

/** Quatre morceaux tirés au sort. Le titre reste à trouver. */
export function drawIdea(rng: () => number): Idea {
  const idea = emptyIdea()
  for (const x of NAMES) if (canDraw(x)) idea[x] = drawField(x, '', rng)
  return idea
}
