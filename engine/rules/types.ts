// SPDX-License-Identifier: GPL-3.0-or-later
/** L'allure d'une enquête : papier, trait, texte discret, bords, cartes, couleur forte. */
export interface Look {
  paper: string; lead: string; soft: string; edge: string; white: string; accent: string
  /** Une mise en page prévue par le moteur : « roman », un poche des années 90 ; « affiche », le voyage des années 30 ; « papier », du papier découpé ; « ecole », un cahier et un tableau noir ; « plaquette », un recueil de poésie ; « ecran », un écran blanc et froid. */
  style?: 'roman' | 'affiche' | 'papier' | 'ecole' | 'plaquette' | 'ecran'
}

/** Ce dont une enquête est faite. Le moteur et l'écran n'en savent pas plus. */
/** « double » : un innocent qui ment deux fois avant de dire vrai, dans les enquêtes `twice`. */
export type Role = 'honnete' | 'menteur' | 'double' | 'coupable'
export type Axis = 'qui' | 'comment' | 'pourquoi'
export type ClashType = 'chronologique' | 'spatiale' | 'linguistique' | 'motif'

export interface Named { id: string; name: string }

/** Ce qu'une carte affirme. Sans heure, le fait vaut toute la soirée. Après minuit, on compte 24:30. */
export interface Fact { key: string; value: string; from?: string; to?: string }

/** Toutes les lignes doivent être vraies. Une liste veut dire « l'un de ceux-là ». */
export interface When { roles?: Record<string, Role[]>; methode?: string[]; mobile?: string[]; tirage?: number[] }

export interface CardVersion { id: string; when?: When; text: string; detail?: string; facts: Fact[] }

export interface Card {
  id: string
  /** Ce que quelqu'un dit ou écrit peut être faux. Ce que l'enquêteur constate est toujours vrai. */
  kind: 'dit' | 'constat'
  title: string
  speaker?: string
  /** Un témoignage : quelqu'un le dit, mais c'est toujours vrai. L'écran le montre comme un constat. */
  sure?: true
  /** Un aveu n'arrive que si une confrontation l'ouvre. Un vers du poème est là toute la partie. */
  pile: 1 | 2 | 'aveu' | 'poeme'
  /** Une carte sans laquelle les autres ne se comprennent pas : elle arrive en tête. */
  first?: boolean
  versions: CardVersion[]
}

export interface Contradiction { cards: [string, string]; type: ClashType; explain: string; opens?: string
  /** Cette preuve dit où était ce suspect : il n'a plus d'autre version à donner. */
  clears?: string
  proves?: Axis }
export interface Intrigue { id: string; culprit: string; method: string; motive: string; story: string
  /** Les innocents qui mentent, s'ils sont toujours les mêmes. */
  liars?: string[] }

/** La dernière page du livre : qui l'a fait, comment, et quand. Il ne dévoile rien de l'histoire. */
export interface Colophon {
  /** Par rôle : « Textes », « Dessins », « Relecture »… `link` : la page de la personne, si elle en veut une. */
  credits: { role: string; names: { name: string; link?: string }[] }[]
  /** Les polices, la technique des images, les outils. */
  making: string
  /** Quand cette édition a été achevée : « décembre 2026 ». */
  date: string
}

/** Une piste à suivre après le premier tri : quelqu'un, ou un lieu. Elle donne ses cartes, prises dans la pile 2. */
export interface Lead { id: string; title: string; text?: string; suspect?: string; cards: string[] }
/** Le joueur choisit ses pistes au lieu de recevoir toute la pile 2. Au-delà de `free`, chacune coûte de la crédibilité. */
export interface Leads { free: number; list: Lead[] }

/** Une mini-affaire : quelques cartes, toujours dans le même ordre, une seule solution. Les premières cartes apprennent les gestes. */
export interface Mini {
  minutes: number
  /** Comment on appelle ces gens : « voisins », « suspects ». */
  people: string
  /** Ce qu'on annonce : « plus difficile », par exemple. Le joueur range alors ses cartes seul, et rien ne dit s'il a ses preuves. Sans valeur : elle apprend à jouer. */
  level?: string
  /** Les questions de la fin, si elles ne sont pas « Qui ? », « Comment ? », « Pourquoi ? ». */
  questions?: Partial<Record<Axis, string>>
  /** Ce que dit Bastiac au début. */
  hello: string
  role: string
  /** Combien mentent, et ce qu'il faut trouver. */
  rule: string
  /** Un conseil au-dessus d'une carte, tant qu'elle attend d'être triée. Sans conseil, les gestes sont rappelés avant de jouer. */
  coach: Record<string, string>
  /** Ce que dit Bastiac à la fin : la personne accusée n'y est pour rien, c'est juste mais sans preuve, tout est prouvé. */
  ending: { erreur: string; intuition: string; resolue: string }
  /** Le titre au-dessus du secret de l'innocent qui mentait. */
  liar: string
  /** Un mot de la fin, sur ceux qui disaient vrai. */
  epilogue?: string
}

/** La fiche d'une enquête, pour l'étagère et le catalogue. Une enquête entière en est une aussi. */
export type Entry = Pick<Case, 'id' | 'version' | 'news' | 'title' | 'summary' | 'intro' | 'look'> & {
  colophon: Pick<Colophon, 'credits'>; mini?: Pick<Mini, 'minutes' | 'level'>; intrigues: { id: string }[]; suspects: { name: string; who: string }[]
}

export interface Case {
  id: string
  /** L'édition. Elle augmente quand une carte, un indice, une règle ou une solution change : les parties en cours s'arrêtent alors. Une faute corrigée ne la change pas. */
  version: number
  /** Ce que cette édition change, en une ligne, sans rien dévoiler. Obligatoire dès la deuxième. */
  news?: string
  title: string
  /** Où et quand, en une ligne. Écrit dans le catalogue. */
  summary: string
  intro: string
  colophon: Colophon
  /** Sans liste de méthodes, on ne demande pas « Comment ? ». */
  mini?: Mini
  /** Ce que cette enquête a de particulier, s'il faut le savoir avant de jouer. */
  advice?: string
  /** Avec des pistes, la pile 2 ne vient pas toute seule. */
  leads?: Leads
  /** La règle propre à cette enquête. Elle se comprend sans avoir joué aux autres. */
  twist?: { title: string; text: string }
  /** Une machine qui accuse toujours quelqu'un, sûre d'elle à `sure` pour cent. Le tirage choisit son premier nom : il ne dit rien de la solution. */
  oracle?: { name: string; sure: number; /** Ce qui l'a trompée, raconté à la fin. */ epilogue: string }
  /** Chaque enquête peut avoir son identité. Sans valeur : la mine de plomb sur papier crème. */
  look?: Look
  /** Combien d'innocents mentent dans chaque partie. */
  liars: number
  /** Un des innocents qui mentent le fait deux fois. Le tirage choisit lequel. */
  twice?: true
  /** Combien de tirages différents pour une même solution : des cartes qui changent sans que la vérité change. Sans valeur : un seul. */
  draws?: number
  /** `who` : qui il est, en quelques mots. Écrit sous son nom, sur chaque carte. `secret` : pourquoi il ment quand il est innocent, et où il était. Raconté à la fin. */
  suspects: (Named & { who: string; /** Un rappel montré à côté du nom sur ses cartes, et en un mot sur le tableau. */ mark?: { text: string; short: string }; secret?: string; /** Une phrase de plus, s'il a menti deux fois. */ again?: string })[]
  methods: Named[]
  motives: Named[]
  cards: Card[]
  contradictions: Contradiction[]
  /** Ce que répond Bastiac à deux cartes qui ne se contredisent pas, mais qu'on a de bonnes raisons de rapprocher. `free` : l'idée est juste, il manque la preuve, et cela ne coûte rien. */
  replies?: { cards: [string, string]; text: string; free?: true }[]
  intrigues: Intrigue[]
}

/** Une partie : une intrigue, et les innocents qui mentent. */
export interface Party { intrigue: string; liars: string[]; draw?: number }

/** Une carte telle qu'elle est dans une partie. */
export interface ShownCard {
  id: string; kind: Card['kind']; title: string; speaker?: string; sure?: true; pile: Card['pile']
  version: string; text: string; detail?: string; facts: Fact[]
}
