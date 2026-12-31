// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient la solution. Ne le lis pas si tu veux jouer.
// Textes écrits avec l'aide de Claude.
import type { Card, Case } from '../../engine/rules/types'

const one = (id: string, pile: Card['pile'], kind: Card['kind'], title: string, text: string, facts: Record<string, string> = {}, more: Partial<Card> = {}): Card =>
  ({ id, pile, kind, title, ...more, versions: [{ id: 'seule', text, facts: Object.entries(facts).map(([key, value]) => ({ key, value })) }] })
const by = (speaker: string): Partial<Card> => ({ speaker })
const PEOPLE = [
  { id: 'armand', name: 'Armand Delmas', who: 'instituteur, bientôt à la retraite', secret: 'Au petit matin, Armand Delmas a vu l\'enveloppe recollée. Il a cru que la dictée avait fui. Le dire, c\'était avouer que la clé pendait à un clou, à trois semaines de sa retraite. Se taire, c\'était laisser tricher. Il s\'est donc écrit un billet à lui-même. Pour qu\'on ne le reconnaisse pas, il y a mis une faute. Il a mis longtemps à la choisir.' },
  { id: 'suzanne', name: 'Suzanne Fougeray', who: 'cantinière, son fils passe l\'examen' },
  { id: 'octave', name: 'Octave Pinson', who: 'facteur, il a porté l\'enveloppe', secret: 'Octave Pinson lit son courrier à Suzanne depuis des années. Depuis Noël, un soir par semaine, il lui apprend à écrire. Lundi, elle lui avait demandé une leçon de plus. Il a bien vu qu\'il manquait un n à son prénom. Il n\'a pas osé le lui dire.' },
  { id: 'raoul', name: 'Raoul Blin', who: 'maire, il veut garder son école' },
]

export const faute: Case = {
  id: 'faute', version: 3, news: 'plus d\'aide sur les cartes : à toi de trouver.', title: 'La faute', liars: 2,
  summary: 'Une école de campagne, un matin d\'examen, juin 1962',
  mini: {
    minutes: 8, people: 'suspects', level: 'plus difficile',
    hello: '« Je venais voir ma nièce passer son certificat. Et voilà que je travaille. »',
    role: 'Tu secondes Judith Bastiac. L\'inspecteur arrive dans une heure. Elle interroge, elle fouille, et tu tries ce qui en sort.',
    rule: 'Cette fois, on ne te dit pas combien mentent. Quelqu\'un peut aussi se tromper de bonne foi. Et deux cartes peuvent avoir l\'air de s\'opposer sans se contredire. Trouve qui a ouvert l\'enveloppe, pourquoi, et qui a écrit le billet.',
    questions: { qui: 'Qui a ouvert l\'enveloppe ?', comment: 'Qui a écrit le billet ?', pourquoi: 'Pourquoi ouvrir l\'enveloppe ?' },
    coach: {},
    ending: {
      erreur: '« Non. Et l\'inspecteur est déjà dans la cour. »',
      intuition: '« C\'est juste. Mais il te manque une preuve, et l\'inspecteur en voudra. »',
      resolue: '« L\'enveloppe ? Elle a dû s\'ouvrir dans la sacoche, monsieur l\'inspecteur. Avec cette humidité. »',
    },
    liar: 'Les petits secrets des autres',
    epilogue: 'Raoul Blin n\'a pas menti. Il s\'est trompé sur le billet, voilà tout. La dictée n\'avait pas quitté l\'enveloppe. Michel l\'a faite comme tout le monde, et il a eu son certificat.',
  },
  colophon: {
    credits: [{ role: 'Textes et dessins', names: [{ name: 'Kestrafell, avec l\'aide de Claude' }] }],
    making: 'Titres en Playwrite France, l\'écriture des écoliers. Texte en Atkinson Hyperlegible. Les images imitent la craie sur un tableau noir. Elles sont tracées par du code.',
    date: 'décembre 2026',
  },
  // Un cahier d'écolier : encre violette, marge rouge.
  look: { paper: '#f3f0e6', lead: '#2a2150', soft: '#544c78', edge: '#756e9c', white: '#fffefa', accent: '#ab2424', style: 'ecole' },
  sound: 'craie',
  intro: 'Le mardi 19 juin 1962, tu accompagnes la commissaire Bastiac dans l\'école d\'un bourg. Les élèves des environs viennent y passer le certificat d\'études, et sa nièce aussi. Les sujets attendaient dans une grande enveloppe de l\'inspection, au fond d\'une armoire. Pendant la nuit, on l\'a ouverte, puis recollée. Sur le bureau du maître, il y a un billet sans signature, en capitales : « TOUT LE MONDE CONNAIS LA DICTÉE. » Si c\'est vrai, l\'examen est annulé pour tous.',
  suspects: PEOPLE,
  // Ici, la deuxième question est « Qui a écrit le billet ? ».
  methods: PEOPLE.map(({ id, name }) => ({ id, name })),
  // Les quatre parlent d'un papier : la liste ne doit pas souffler la réponse.
  motives: [{ id: 'copier', name: 'Pour recopier les sujets' }, { id: 'dictee', name: 'Pour mettre une dictée plus facile' }, { id: 'retirer', name: 'Pour retirer la fiche d\'un candidat' }, { id: 'papier', name: 'Pour changer une fiche' }],
  cards: [
    one('dit-armand', 1, 'dit', 'Déclaration', '« L\'enveloppe ? Sous clé, dans l\'armoire, depuis hier matin. Et la clé dort chez moi, au-dessus de la classe. Moi aussi, d\'ailleurs : à dix heures, j\'étais couché. »', { cle: 'poche' }, by('armand')),
    one('dit-raoul', 1, 'dit', 'Déclaration', '« “Connais”, avec un s ! Le maître aurait écrit “connaît”. L\'auteur de ce billet n\'a jamais eu son certificat. Cherchez chez ceux qui écrivent mal. »', { auteur: 'ignorant' }, by('raoul')),
    one('dit-suzanne', 1, 'dit', 'Déclaration', '« Mon Michel passe l\'examen, alors j\'ai du souci. Le maître a laissé un mot sur ma porte, comme souvent. Rien de spécial pour aujourd\'hui. Alors je fais mon travail. »', { mot: 'rien' }, by('suzanne')),
    one('dit-octave', 1, 'dit', 'Déclaration', '« Hier matin, je l\'ai remise au maître en main propre, bien collée. Le soir, j\'ai joué à la belote au café, jusqu\'à la fermeture. Et j\'ai perdu. »', { octave: 'cafe' }, by('octave')),
    one('rabat', 1, 'constat', 'Le rabat de l\'enveloppe', 'Il gondole. On l\'a ouvert à la vapeur, puis recollé. Bastiac le sent : de la colle blanche d\'écolier, à l\'amande. Il y en a un pot sur chaque table.'),
    one('bordereau', 1, 'dit', 'Le bordereau', 'L\'inspection l\'a joint à l\'enveloppe : « Une dictée. Deux problèmes. Vingt-deux fiches de candidats, que l\'inspecteur lira à voix haute. Vingt et une sont signées par un parent. »', { signatures: 'vingt-et-une' }),
    one('temoin-raoul', 1, 'dit', 'Témoignage', '« J\'ai travaillé tard à la mairie, juste en face. À onze heures du soir, il y avait encore de la lumière dans la classe. »', {}, { speaker: 'raoul', sure: true }),
    one('lettre', 2, 'constat', 'Le bureau du maire', 'Une lettre de l\'inspection : « Trop d\'échecs au certificat, et les familles s\'en vont. L\'école pourrait fermer. » Dans la marge, de la main du maire : « Cette année, pas un seul ! »'),
    one('cafe', 2, 'constat', 'L\'ardoise du café', 'On y marque les parties de belote. « Lundi soir : Roux, Marchand, Petit. Octave n\'est pas venu, on n\'a pas joué. »', { octave: 'ailleurs' }),
    one('cahier', 2, 'constat', 'Un cahier de brouillon', 'À la cantine, sous une pile de torchons. La même ligne, page après page : « Suzane Fougeray ». Au début, l\'écriture tremble. À la fin, c\'est presque beau.', { ecrit: 'son-nom' }),
    one('buvard', 2, 'constat', 'Le buvard', 'Dans le cahier d\'appel, que le maître garde toujours sur lui. Bastiac tient le buvard devant une glace. On y lit, en capitales : « TOUT LE MONDE CONNAÎT LA DICTÉE. » Sans faute.', { auteur: 'instruit', billet: 'armand' }),
    one('cle', 2, 'constat', 'La clé de l\'armoire', 'Elle pend à un clou, derrière la carte de France. Autour du clou, la peinture est usée. Une petite fille te l\'a montrée : « C\'est là qu\'elle est tout le temps. »', { cle: 'clou' }),
    one('fiches', 2, 'constat', 'Dans l\'enveloppe', 'La dictée et les problèmes sont là. Tu comptes vingt-deux fiches, et vingt-deux signatures. Sous l\'une, on a gratté une croix, et il manque une lettre au prénom. Bastiac la range sans un mot.', { signatures: 'vingt-deux', ecrit: 'son-nom' }),
    one('cantine', 2, 'constat', 'La porte de la cantine', 'Un mot du maître y est punaisé : « Mardi, examen. Pas de cantine. » Tu pousses la porte. Quarante assiettes sont mises, et la soupe chauffe.', { mot: 'pas-de-cantine' }),
    one('aveu-armand', 'aveu', 'dit', 'Nouvelle version', '« Bon, la clé est au clou, et tout le bourg le sait. Ce matin, l\'enveloppe était recollée, et ce billet posé là. Je ne sais pas de qui il est. J\'ai eu peur pour ma retraite. »', { billet: 'inconnu' }, by('armand')),
    one('aveu-octave', 'aveu', 'dit', 'Nouvelle version', '« Bon, j\'étais chez quelqu\'un, jusqu\'à dix heures. J\'ai promis de ne pas dire chez qui. On a travaillé, et c\'est tout. Ne souriez pas. »', {}, by('octave')),
    one('aveu-suzanne', 'aveu', 'dit', 'Nouvelle version', '« Je ne sais pas lire. Voilà. Ni lire ni écrire, pas même mon nom. Alors la dictée, qu\'est-ce que j\'en ferais ? Ne le dites pas à Michel. »', { ecrit: 'rien' }, by('suzanne')),
  ],
  contradictions: [
    { cards: ['dit-armand', 'cle'], type: 'spatiale', explain: 'Chez lui, dit le maître. La clé pend à un clou, dans la classe, et les enfants le savent.', opens: 'aveu-armand' },
    { cards: ['dit-octave', 'cafe'], type: 'spatiale', explain: 'Lundi soir, les joueurs de belote ont attendu Octave. Il n\'est pas venu.', opens: 'aveu-octave' },
    { cards: ['dit-suzanne', 'cantine'], type: 'linguistique', explain: 'Rien de spécial, dit Suzanne. Le mot dit : pas de cantine. Et le couvert est mis pour quarante.', opens: 'aveu-suzanne' },
    { cards: ['dit-raoul', 'buvard'], type: 'linguistique', explain: 'La même phrase a d\'abord été écrite sans faute.' },
    { cards: ['aveu-armand', 'buvard'], type: 'linguistique', explain: 'Le maître dit qu\'il ne sait pas de qui est le billet. La phrase est sur le buvard de son cahier d\'appel.', proves: 'comment' },
    { cards: ['bordereau', 'fiches'], type: 'motif', explain: 'Vingt et une fiches signées, dit l\'inspection. Tu viens d\'en compter vingt-deux.', proves: 'pourquoi' },
    { cards: ['aveu-suzanne', 'fiches'], type: 'linguistique', explain: 'Suzanne dit qu\'elle ne sait pas signer. Sur les fiches, tous les parents ont signé.' },
    { cards: ['aveu-suzanne', 'cahier'], type: 'linguistique', explain: 'Pas même son nom, dit Suzanne. Elle l\'a recopié pendant des pages, et il y manque toujours la même lettre.', proves: 'qui' },
  ],
  replies: [
    { cards: ['dit-armand', 'temoin-raoul'], text: '« Une lampe ne dit pas qui veille. »' },
    { cards: ['dit-octave', 'rabat'], text: '« Le matin, elle était bien collée. C\'est la nuit qui m\'intéresse. »' },
    { cards: ['dit-raoul', 'cahier'], text: '« Une lettre qui manque, ce n\'est pas un s de trop. Et ce n\'est pas la même main. »' },
  ],
  intrigues: [{ id: 'signature', culprit: 'suzanne', method: 'armand', motive: 'papier', liars: ['armand', 'octave'],
    story: 'La croix, c\'était elle. Avant l\'examen, l\'inspecteur lit chaque fiche à voix haute, devant les familles. L\'inspecteur l\'avait dit à Octave en lui confiant le pli, et Octave l\'avait raconté à Suzanne Fougeray : les fiches étaient dedans. Elle venait d\'apprendre à écrire son nom, et elle ne voulait pas que Michel entende parler d\'une croix. Lundi, à onze heures du soir, elle a pris la clé au clou et fait chauffer de l\'eau. Elle a cherché la croix. Il n\'y en avait qu\'une. Elle l\'a grattée, puis elle a signé : « Suzane », avec un seul n. Ce matin, l\'inspecteur a lu le nom de Suzanne Fougeray. Il a regardé le papier gratté, puis Bastiac, et il a tourné la page. Le maître aussi a vu. Il a pris son crayon rouge, puis il l\'a reposé. En trente ans, c\'est la seule faute qu\'il n\'a pas corrigée.' }],
}
