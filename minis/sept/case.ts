// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient la solution. Ne le lis pas si tu veux jouer.
// Textes et poème écrits avec l'aide de Claude.
import type { Card, Case } from '../../engine/rules/types'

const one = (id: string, pile: Card['pile'], kind: Card['kind'], title: string, text: string, facts: Record<string, string> = {}, more: Partial<Card> = {}): Card =>
  ({ id, pile, kind, title, ...more, versions: [{ id: 'seule', text, facts: Object.entries(facts).map(([key, value]) => ({ key, value })) }] })
const by = (speaker: string): Partial<Card> => ({ speaker })
/** Les sept vers, tels qu'ils sont imprimés dans onze exemplaires. Le quatrième commençait par « Avril ». */
const VERSES: [string, Record<string, string>?][] = [
  ['Rien ne bouge ce soir que l\'eau dans la gouttière.'],
  ['On m\'a laissé la lampe, on m\'a pris le chemin.'],
  ['Sept marches pour descendre, et le mur par-derrière.'],
  ['Mai peut bien revenir, je n\'ai plus de fenêtre.', { lieu: 'sans-fenetre', quatrieme: 'mai' }],
  ['Le pain a le goût gris des choses de demain.', { table: 'grise' }],
  ['Il faut garder pour soi le nom qu\'on voudrait mettre'],
  ['Et le laisser au bord, où tu mettras la main.'],
]

export const sept: Case = {
  id: 'sept', version: 2, news: 'une introduction plus claire, et des réponses plus justes.', title: 'L\'exemplaire sept', liars: 2,
  summary: 'Une librairie, un soir de lecture, novembre 1954',
  mini: {
    minutes: 10, people: 'suspects', level: 'avec un poème',
    hello: '« Je n\'entends rien à la poésie. Lis-la, toi. Et relis-la. »',
    role: 'Tu secondes Judith Bastiac. La lecture reprend dans une demi-heure. Elle interroge, elle fouille, et tu gardes le poème.',
    rule: 'On ne te dit pas combien mentent, et quelqu\'un peut se tromper de bonne foi. Trouve qui a coupé la page, pourquoi, et qui a écrit le poème.',
    questions: { qui: 'Qui a coupé la page\u00a0?', comment: 'Qui a écrit le poème\u00a0?', pourquoi: 'Pourquoi couper la page\u00a0?' },
    coach: {},
    ending: {
      erreur: '« Non. Relis le poème. Depuis le début. »',
      intuition: '« C\'est juste, et tu ne peux pas le prouver. Les poètes font ça très bien. »',
      resolue: '« Laisse la page où elle est. Et va t\'asseoir, ça recommence. »',
    },
    liar: 'Ce que les autres taisaient',
    epilogue: 'Jeanne Aubin s\'est trompée : la page n\'était pas à vendre. Mais elle avait vu avant tout le monde que quelque chose clochait au bord des vers.',
  },
  colophon: {
    credits: [{ role: 'Textes, poème et dessins', names: [{ name: 'Kestrafell, avec l\'aide de Claude' }] }],
    making: 'Composé en EB Garamond, texte des cartes en Atkinson Hyperlegible. Les portraits tiennent en quelques traits de plume bleue et un aplat. Ils sont tracés par du code.',
    date: 'décembre 2026',
  },
  // Une plaquette de poésie : du blanc, du noir, un seul bleu.
  look: { paper: '#f8f6f0', lead: '#1b1b1d', soft: '#55524d', edge: '#817c73', white: '#fffffd', accent: '#1f3f94', style: 'plaquette' },
  twist: { title: 'Le poème', text: 'Il reste sous tes yeux toute la partie. Bastiac en est sûre : il raconte l\'endroit et l\'époque où on l\'a écrit. Reste à savoir où, et qui parle. Pour le confronter, glisse une carte vers le haut, puis touche un vers. Une carte du tableau se confronte aussi : touche-la d\'abord.' },
  sound: 'plume',
  intro: 'Samedi 20 novembre 1954. Tu accompagnes la commissaire Bastiac à une soirée de poésie, à la librairie Aubin. Le poète Léonce Varenne y présente son livre, imprimé en douze exemplaires numérotés. À l\'entracte, quelqu\'un ouvre le numéro sept : il y manque une page. Varenne pâlit, et refuse de dire ce qu\'il y avait dessus. Bastiac prend un autre exemplaire, le numéro trois, et y retrouve la page. C\'est un poème de sept vers, celui que Varenne a lu au début de la soirée. Elle te le tend.',
  suspects: [
    { id: 'leonce', name: 'Léonce Varenne', who: 'poète, il lit ce soir', secret: 'Léonce Varenne n\'a pas écrit ce poème. En 1943, il était caché dans la cave d\'Anselme Rey, et Rosalie aussi. Elle le lui a laissé un matin, en montant. Il l\'a gardé onze ans, puis il l\'a signé. Il trouvait qu\'« Avril » sonnait mal. Il a mis « Mai ». Le nom au bord, il ne l\'a jamais cherché. Il avait peur que ce ne soit pas le sien.' },
    { id: 'mathilde', name: 'Mathilde Varenne', who: 'sa femme, elle vend les livres' },
    { id: 'anselme', name: 'Anselme Rey', who: 'imprimeur du recueil', secret: 'Rosalie était sa sœur. Elle portait des messages, on la recherchait. Anselme Rey a reconnu son poème, et il n\'a rien dit. Il a composé le quatrième vers comme elle l\'avait écrit, il a tiré un seul exemplaire, puis il a corrigé. C\'était le sept, à cause des sept marches. Il l\'a posé sur la table avec les autres, et il a attendu que quelqu\'un l\'ouvre.' },
    { id: 'jeanne', name: 'Jeanne Aubin', who: 'fille du libraire, elle lit tout' },
  ],
  methods: [{ id: 'leonce', name: 'Léonce Varenne' }, { id: 'mathilde', name: 'Mathilde Varenne' }, { id: 'anselme', name: 'Anselme Rey' }, { id: 'absent', name: 'Quelqu\'un qui n\'est pas là ce soir' }],
  motives: [{ id: 'vendre', name: 'Pour la vendre' }, { id: 'garder', name: 'Pour la garder' }, { id: 'cacher', name: 'Pour qu\'on ne la lise jamais' }, { id: 'lire', name: 'Pour qu\'elle soit lue' }],
  cards: [
    ...VERSES.map(([text, facts], i) => one(`v${i + 1}`, 'poeme', 'constat', `Vers ${i + 1}`, text, facts)),
    one('dit-anselme', 1, 'dit', 'Déclaration', '« J\'ai tout composé à la main, lettre après lettre. Mon atelier, c\'est une pièce au rez-de-chaussée, rien d\'autre. Pas d\'étage, pas de cave. »', { cave: 'non' }, by('anselme')),
    one('dit-leonce', 1, 'dit', 'Déclaration', '« Ce poème ? Il m\'est venu d\'un trait, une nuit, à ma table de travail. La fenêtre était grande ouverte. On n\'explique pas ces choses-là. »', { lieu: 'fenetre' }, by('leonce')),
    one('dit-jeanne', 1, 'dit', 'Une idée', '« Une page de Varenne, tirée à douze ! Un collectionneur la paierait très cher. Elle est déjà dans la poche d\'un client, votre page. »', { page: 'volee' }, by('jeanne')),
    one('dit-mathilde', 1, 'dit', 'Déclaration', '« Je tape ses poèmes depuis dix ans. Celui-là, il ne me l\'a pas donné à taper. À l\'entracte ? J\'étais à la caisse. Les poètes mangent aussi. »', { mathilde: 'caisse' }, by('mathilde')),
    one('couteau', 1, 'constat', 'Le numéro sept', 'La page n\'est pas arrachée. On l\'a coupée net, tout près de la couture, le long d\'une règle. À la caisse, il y a une règle, et un canif pour ouvrir les paquets de livres.'),
    one('critique', 1, 'dit', 'Le journaliste', '« À l\'entracte, Varenne m\'a tenu la jambe près du poêle. Il parle de son poème comme d\'un dimanche : la table mise, le bon pain, la paix. »', { table: 'bonne' }),
    one('factures', 1, 'constat', 'Une lettre de l\'imprimeur', 'Dans la veste du poète, dépliée : « Léonce, c\'est ma troisième lettre. Tu me dois le papier, l\'encre et le reste. Surtout le reste. A. Rey. »'),
    one('registre', 2, 'constat', 'Le registre de l\'imprimeur', '« Numéros un à six, huit à douze : tirés après correction. Numéro sept : tiré avant. » Une croix, puis : « Le seul juste. »', { tirage: 'un-seul' }),
    one('cave', 2, 'constat', 'Sous le tapis de l\'atelier', 'L\'atelier est au fond de la cour. Une trappe, sept marches. En bas, un matelas, une lampe : rien n\'a bougé. Au mur, une jeune femme qui rit. Au dos de la photo : « Rosalie Rey, mars 1943 ».', { cave: 'oui' }),
    one('carnet', 2, 'constat', 'Le carnet de Jeanne', 'Elle a recopié le poème. Au bord, elle a repassé à l\'encre la première lettre de chaque vers. En dessous, elle a écrit : « Presque. Mais non. »'),
    one('epreuve', 2, 'constat', 'L\'épreuve, dans l\'atelier', 'Elle n\'a pas quitté le tiroir. Le quatrième vers commençait par « Avril peut revenir ». Au crayon, le poète a mis : « Mai peut bien revenir. Avril sonne mal. »', { auteur: 'absent' }),
    one('temoin-jeanne', 2, 'dit', 'Témoignage', '« J\'ai passé l\'entracte à attendre devant la caisse, avec M. Rey qui pestait. Personne n\'est venu nous servir. »', { mathilde: 'ailleurs' }, { speaker: 'jeanne', sure: true }),
    one('page', 2, 'constat', 'Le pupitre', 'La page du numéro sept est là. On l\'a glissée dans les feuilles du poète, juste à l\'endroit où il doit reprendre sa lecture. Dans la marge, au crayon : « Pas sans elle. »', { page: 'rendue' }),
    one('aveu-leonce', 'aveu', 'dit', 'Nouvelle version', '« Bon. Je l\'ai écrit pendant la guerre, caché dans une cave. Chaque mot est pesé. Changez-en un, et tout s\'écroule. Voilà pourquoi je n\'y ai jamais touché. »', { auteur: 'leonce' }, by('leonce')),
    one('aveu-mathilde', 'aveu', 'dit', 'Nouvelle version', '« J\'étais dans la cour. Ce poème, je l\'ai découvert ce soir, comme vous. “Avril peut revenir, je n\'ai plus de fenêtre”… Après ça, il me fallait de l\'air. »', { quatrieme: 'avril' }, by('mathilde')),
    one('aveu-anselme', 'aveu', 'dit', 'Nouvelle version', '« Oui, il y a une cave. Pendant la guerre, j\'y ai caché du monde. Tous ne sont pas revenus. Mais mes douze exemplaires sont les mêmes, à la lettre près. »', { tirage: 'pareils' }, by('anselme')),
  ],
  contradictions: [
    { cards: ['dit-leonce', 'v4'], type: 'linguistique', explain: 'Une fenêtre grande ouverte, dit le poète. Le vers dit : « je n\'ai plus de fenêtre ».', opens: 'aveu-leonce' },
    { cards: ['critique', 'v5'], type: 'linguistique', explain: 'La table mise, le bon pain, dit le poète. Dans le poème, le pain a « le goût gris ».' },
    { cards: ['dit-mathilde', 'temoin-jeanne'], type: 'spatiale', explain: 'Jeanne a passé l\'entracte devant la caisse. Mathilde n\'y était pas.', opens: 'aveu-mathilde' },
    { cards: ['dit-anselme', 'cave'], type: 'spatiale', explain: 'Pas de cave, dit Anselme. Tu viens d\'en descendre les sept marches.', opens: 'aveu-anselme' },
    { cards: ['aveu-anselme', 'registre'], type: 'linguistique', explain: 'Tous les mêmes, dit Anselme. Son registre en met un à part.' },
    { cards: ['aveu-leonce', 'epreuve'], type: 'linguistique', explain: 'Il n\'y a jamais touché, dit le poète. L\'épreuve porte sa correction. Celui qui a pesé chaque mot aurait vu ce qu\'il défaisait.', proves: 'comment' },
    { cards: ['aveu-mathilde', 'v4'], type: 'linguistique', explain: 'Mathilde cite « Avril ». Le vers que le poète a lu ce soir dit « Mai ».', proves: 'qui' },
    { cards: ['dit-jeanne', 'page'], type: 'motif', explain: 'Dans la poche d\'un client, dit Jeanne. La page attend sur le pupitre, là où le poète doit reprendre.', proves: 'pourquoi' },
  ],
  replies: [
    { cards: ['aveu-leonce', 'carnet'], free: true, text: '« Jeanne a vu quelque chose au bord, et lui non. Tu brûles. Trouve-moi un papier de sa main. »' },
    { cards: ['aveu-leonce', 'v4'], free: true, text: '« Ce vers cloche, tu as raison. Il me faut la preuve qu\'on y a touché. »' },
    { cards: ['dit-leonce', 'epreuve'], free: true, text: '« On peut corriger ce qui est venu d\'un trait. Mais garde cette épreuve sous la main. »' },
    { cards: ['aveu-leonce', 'registre'], free: true, text: '« Une correction, oui. Mais de qui ? Il me faut le papier où elle est écrite. »' },
    { cards: ['dit-anselme', 'v3'], text: '« Sept marches, oui. Mais chez qui ? »' },
    { cards: ['dit-mathilde', 'couteau'], text: '« Tout le monde passe devant la caisse. Même toi. »' },
  ],
  intrigues: [{ id: 'rosalie', culprit: 'mathilde', method: 'absent', motive: 'lire', liars: ['leonce', 'anselme'],
    story: 'Mathilde Varenne tape les poèmes de son mari depuis dix ans. Celui-là, il ne le lui avait pas donné à taper. À l\'entracte, elle a ouvert le numéro sept, et elle a lu « Avril ». Puis elle a lu le bord. Elle n\'était pas jalouse. Elle a seulement voulu qu\'il le dise lui-même. Elle a emporté le livre dans la cour, avec le canif et la règle de la caisse. Elle a coupé la page et l\'a glissée dans ses feuilles. À neuf heures, Léonce Varenne est monté au pupitre. Il a vu la page. Il est resté longtemps sans parler. Il a lu les sept vers, puis la première lettre de chacun.' }],
}
