// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient les solutions. Ne le lis pas si tu veux jouer.
// Textes provisoires du prototype, écrits avec l'aide de Claude.
import type { Card, Case, Contradiction, Role } from '../../engine/rules/types'

/*
 * Une heure n'est pas une heure. La gare avance d'une heure sur le train, et chaque montre a la sienne.
 * Edgar Morvane tombe à 3 h 10 à la gare, 2 h 10 au train. Les faits sont tous comptés à l'heure du train.
 * « Trois heures dix » veut donc dire l'heure du crime, ou une heure plus tard : c'est là que sont les pièges.
 * L'écart est historique (base IANA) : en mars 1937, Paris est à UTC et la Suisse à UTC+1. La France passe à l'heure d'été le 4 avril.
 * Vallorbe est une vraie gare frontière. Ses deux horloges sont inventées, d'après celles de la gare de Bâle.
 * Les lieux de la deuxième version changent d'un tirage à l'autre, et l'heure des machines du train aussi.
 * Un suspect ment sur lui-même, jamais sur un autre. La deuxième version d'un innocent tient, celle du coupable tombe.
 */
type Clock = 'gare' | 'train'
/** Le même moment, puis une heure plus tard, à chacune des deux heures. */
const HALF: Record<Clock, [now: string, later: string]> = {
  gare: ['Entre trois heures et trois heures et demie', 'Entre quatre heures et quatre heures et demie'],
  train: ['Entre deux heures et deux heures et demie', 'Entre trois heures et trois heures et demie'],
}

interface SuspectCards {
  id: string
  /** L'heure de sa montre. */
  watch: Clock
  says: string
  /** Un autre suspect dit ce qu'il a vu ou entendu, à sa montre à lui. Il dit vrai. */
  witness: { by: string; saw: string; explain: string }
  /** Où il dit être allé dans sa deuxième version. Le tirage choisit : un habitué ne doit pas savoir d'avance quel lieu parle de qui. */
  claims: { place: string; says: string; explain: string }[]
  /** Pourquoi il mentait. Vrai pour tous ses lieux. */
  secret: string
}

const suspects: SuspectCards[] = [
  {
    id: 'irma', watch: 'gare',
    says: '« Morvane m\'envoyait des roses, jadis. De trois heures à trois heures et demie, à ma montre, j\'ai passé mes vieux disques au salon du train. Le gramophone n\'a pas arrêté. »',
    witness: { by: 'ada', saw: 'le gramophone du salon est resté muet. Quand il joue, on l\'entend de toute la gare.',
      explain: 'La montre d\'Ada retarde d\'une heure sur celle d\'Irma. Elles parlent du même moment, et le gramophone était muet.' },
    claims: [
      { place: 'fourgon', says: '« Bon. Je n\'ai pas passé de disques. À trois heures dix, à ma montre, j\'étais au fourgon à bagages. J\'ouvrais une malle que je ne montre à personne. »',
        explain: 'Trois heures dix à la montre d\'Irma, c\'est deux heures dix au train. Le fourgon était fermé à clé.' },
      { place: 'buffet', says: '« Bon. Je n\'ai pas passé de disques. À trois heures dix, à ma montre, j\'étais au buffet de la gare, en robe du soir. Je ne vous dirai pas pourquoi. »',
        explain: 'La montre d\'Irma est à l\'heure de la gare. À trois heures dix, le buffet était fermé.' },
    ],
    secret: 'Irma Vasko ne chante plus. Mais certaines nuits, elle remet une robe de scène, juste quelques minutes, puis elle la range. Elle a préféré le mensonge à la pitié.',
  },
  {
    id: 'lucien', watch: 'gare',
    says: '« J\'ai vu Morvane perdre une fortune sans ciller. De trois heures à trois heures et demie, à ma montre, j\'ai fait des patiences sous la lampe du quai. J\'ai perdu, moi aussi. »',
    witness: { by: 'gaspard', saw: 'la lampe du quai était éteinte. On n\'y voyait pas ses propres pieds.',
      explain: 'La montre de Gaspard retarde d\'une heure sur celle de Lucien. Elles parlent du même moment. On ne joue pas aux cartes sous une lampe éteinte.' },
    claims: [
      { place: 'bains', says: '« D\'accord, pas de patiences. À trois heures dix, à ma montre, j\'étais à la salle de bains du train, dans l\'eau brûlante. On y réfléchit mieux. »',
        explain: 'Trois heures dix à la montre de Lucien, c\'est deux heures dix au train. Le bain était glacé : personne ne trempait dans l\'eau brûlante.' },
      { place: 'pompe', says: '« D\'accord, pas de patiences. À trois heures dix, à ma montre, j\'étais à la pompe de la gare, les mains sous l\'eau. On y réfléchit mieux. »',
        explain: 'La montre de Lucien est à l\'heure de la gare. À trois heures dix, la pompe n\'a pas donné une goutte.' },
    ],
    secret: 'Lucien Cassard trempait ses mains dans l\'eau. Elles tremblent depuis l\'hiver, et l\'eau les calme pour quelques heures. Un croupier dont les mains tremblent est un croupier fini.',
  },
  {
    id: 'nora', watch: 'gare',
    says: '« Nora Kessel est mon nom de voyage. De trois heures à trois heures et demie, à ma montre, j\'ai fait les cent pas dans la salle d\'attente. Je prépare une partie. »',
    witness: { by: 'irma', saw: 'le chien du chef de gare n\'a pas aboyé. Il dort dans la salle d\'attente, et il aboie dès qu\'on entre.',
      explain: 'Les montres d\'Irma et de Nora ont la même heure. Le chien n\'a pas aboyé : personne ne marchait dans la salle d\'attente.' },
    claims: [
      { place: 'telegraphe', says: '« J\'ai menti. À trois heures dix, à ma montre, j\'étais au télégraphe de la gare. J\'envoyais un coup à un adversaire, très loin d\'ici. Gardez cela pour vous. »',
        explain: 'La montre de Nora est à l\'heure de la gare. À trois heures dix, la ligne était coupée : elle n\'a rien envoyé.' },
      { place: 'buffet', says: '« J\'ai menti. À trois heures dix, à ma montre, j\'étais au buffet de la gare, au téléphone. Je dictais un coup à un adversaire, très loin d\'ici. Gardez cela pour vous. »',
        explain: 'La montre de Nora est à l\'heure de la gare. À trois heures dix, le buffet était fermé.' },
    ],
    secret: 'Nora Kessel jouait aux échecs avec son frère, resté dans le pays qu\'elle a fui. S\'il lui écrivait, on l\'arrêterait. Alors ils s\'envoient des coups, sous de faux noms. Tant qu\'il joue, elle sait qu\'il est vivant.',
  },
  {
    id: 'ada', watch: 'train',
    says: '« Je photographie les guerres que Morvane a armées. De deux heures à deux heures et demie, à ma montre, j\'ai pris l\'éboulement au magnésium. De grands éclairs. »',
    witness: { by: 'lucien', saw: 'il faisait un noir d\'encre du côté de l\'éboulement. Pas un éclair, pas une étincelle.',
      explain: 'La montre de Lucien avance d\'une heure sur celle d\'Ada. Elles parlent du même moment, et il n\'y a pas eu un seul éclair.' },
    claims: [
      { place: 'buffet', says: '« Je n\'ai pas pris de photos. À deux heures dix, à ma montre, j\'étais au buffet de la gare, devant un café. J\'attendais quelqu\'un qui n\'est pas venu. »',
        explain: 'Deux heures dix à la montre d\'Ada, c\'est trois heures dix à la gare. Le buffet était fermé.' },
      { place: 'fourgon', says: '« Je n\'ai pas pris de photos. À deux heures dix, à ma montre, j\'étais au fourgon à bagages, assise sur une malle. J\'attendais quelqu\'un qui n\'est pas venu. »',
        explain: 'La montre d\'Ada est à l\'heure du train. À deux heures dix, le fourgon était fermé à clé.' },
      { place: 'telegraphe', says: '« Je n\'ai pas pris de photos. À deux heures dix, à ma montre, j\'étais au télégraphe de la gare. J\'envoyais un mot à quelqu\'un qui n\'est pas venu. »',
        explain: 'Deux heures dix à la montre d\'Ada, c\'est trois heures dix à la gare. La ligne était coupée : elle n\'a rien envoyé.' },
    ],
    secret: 'Ada Marin attendait sa mère, qui vit de ce côté de la frontière. Elles ne se sont pas vues depuis douze ans. La vieille dame avait écrit qu\'elle viendrait. Ada a eu honte d\'avoir attendu pour rien.',
  },
  {
    id: 'gaspard', watch: 'train',
    says: '« Je nourris tout ce train, et Morvane renvoyait mes plats. De deux heures à deux heures et demie, à ma montre, j\'ai cuit le pain du matin. La cheminée de la cuisine fumait. »',
    witness: { by: 'nora', saw: 'une chouette a hululé sans arrêt, perchée sur la cheminée de la cuisine.',
      explain: 'La montre de Nora avance d\'une heure sur celle de Gaspard. Elles parlent du même moment. Une chouette ne se pose pas sur une cheminée qui fume.' },
    claims: [
      { place: 'pompe', says: '« Le pain a cuit plus tard, voilà. À deux heures dix, à ma montre, je remplissais mes bidons à la pompe de la gare. Un chef sans eau ! »',
        explain: 'Deux heures dix à la montre de Gaspard, c\'est trois heures dix à la gare. La pompe n\'a pas donné une goutte.' },
      { place: 'bains', says: '« Le pain a cuit plus tard, voilà. À deux heures dix, à ma montre, je remplissais mes bidons d\'eau chaude à la salle de bains du train. Un chef sans eau ! »',
        explain: 'La montre de Gaspard est à l\'heure du train. À deux heures dix, l\'eau du bain était glacée : il n\'a pas rempli un seul bidon.' },
    ],
    secret: 'L\'eau de Gaspard Thiry n\'était pas pour la cuisine. Une famille sans papiers se cache dans le wagon de queue. Il la nourrit depuis Paris, et il n\'a rien dit pour ne pas la faire descendre.',
  },
]

/** Le lieu dont parle chaque suspect. Un lieu ne sert jamais à deux suspects à la fois. */
const WHERE: Record<string, string>[] = [
  { irma: 'fourgon', lucien: 'bains', nora: 'telegraphe', ada: 'buffet', gaspard: 'pompe' },
  { irma: 'buffet', lucien: 'pompe', nora: 'telegraphe', ada: 'fourgon', gaspard: 'bains' },
  { irma: 'fourgon', lucien: 'bains', nora: 'buffet', ada: 'telegraphe', gaspard: 'pompe' },
  { irma: 'fourgon', lucien: 'pompe', nora: 'buffet', ada: 'telegraphe', gaspard: 'bains' },
  { irma: 'fourgon', lucien: 'pompe', nora: 'telegraphe', ada: 'buffet', gaspard: 'bains' },
  { irma: 'buffet', lucien: 'bains', nora: 'telegraphe', ada: 'fourgon', gaspard: 'pompe' },
]

/** Une machine y note une heure de fermeture, qui contredit ou non celui qui dit y être allé. */
interface Place {
  id: string; title: string
  /** À l'heure du train : fermé au moment du crime. */
  at: [from: string, to: string]
  /** Au moment du crime, puis une heure plus tard, à l'heure de la machine. Les machines du train suivent l'une ou l'autre, selon le tirage. */
  shut: Partial<Record<Clock, [now: string, later: string]>>
  text: (clock: string, hour: string) => string
}
const places: Place[] = [
  { id: 'fourgon', title: 'Le fourgon à bagages', at: ['26:00', '27:00'],
    shut: { train: ['de deux heures à trois heures', 'de trois heures à quatre heures'], gare: ['de trois heures à quatre heures', 'de quatre heures à cinq heures'] },
    text: (clock, hour) => `Une seule porte. Un enregistreur note chaque tour de clé, ${clock}. Cette nuit, elle est restée fermée ${hour}.` },
  { id: 'bains', title: 'La salle de bains du train', at: ['26:05', '26:30'],
    shut: { train: ['de deux heures cinq à deux heures et demie', 'de trois heures cinq à trois heures et demie'], gare: ['de trois heures cinq à trois heures et demie', 'de quatre heures cinq à quatre heures et demie'] },
    text: (clock, hour) => `Carrelage blanc, baignoire de cuivre. Un cadran note la chaleur de l'eau, ${clock} : eau glacée ${hour}.` },
  { id: 'telegraphe', title: 'Le télégraphe de la gare', at: ['26:00', '27:00'],
    shut: { gare: ['de trois heures à quatre heures', 'de quatre heures à cinq heures'] },
    text: (clock, hour) => `Une bande de papier sort de la machine, ${clock}. Au milieu, un long blanc : ligne coupée ${hour}.` },
  { id: 'buffet', title: 'Le buffet de la gare', at: ['26:05', '26:45'],
    shut: { gare: ['de trois heures cinq à quatre heures moins le quart', 'de quatre heures cinq à cinq heures moins le quart'] },
    text: (clock, hour) => `Le patron vide la salle, puis baisse le rideau de fer. Un cadran le note, ${clock}. Cette nuit, rideau baissé ${hour}.` },
  { id: 'pompe', title: 'La pompe de la gare', at: ['26:00', '26:20'],
    shut: { gare: ['de trois heures à trois heures vingt', 'de quatre heures à quatre heures vingt'] },
    text: (clock, hour) => `Une pompe de fonte, avec un compteur qui trace une courbe, ${clock}. Pas une goutte n'est sortie ${hour}.` },
]
/** Un tirage croise trois choix sans lien entre eux : qui parle de quel lieu, l'heure des machines du train, et l'heure de fermeture des lieux dont personne ne parle. */
const DRAWS = [false, true].flatMap((flip) => (['train', 'gare'] as const).flatMap((clock) => WHERE.map((where) => ({ where, clock, flip }))))
const CLOCKS: Record<Clock, string> = { train: 'à l\'heure du train', gare: 'à l\'heure de la gare' }

interface OptionCards {
  axis: 'methode' | 'mobile'
  id: string
  others: string[]
  key: string
  paperTitle: string
  paper: string
  traceTitle: string
  text: string
  fits: string
  breaks: string
  type: Contradiction['type']
  explain: string
}

const options: OptionCards[] = [
  {
    axis: 'methode', id: 'oreiller', others: ['aiguille', 'coup'], key: 'oreillers',
    paperTitle: 'La fiche de la cabine 7', paper: 'Remplie par le service, le soir : « Lit fait. Deux oreillers neufs, posés l\'un sur l\'autre. Monsieur Morvane ne veut plus être dérangé. »',
    traceTitle: 'Le lit de Morvane', text: 'Un lit étroit, contre la fenêtre. Tu soulèves la couverture, puis tu regardes dessous.',
    fits: 'Deux oreillers bien gonflés, l\'un sur l\'autre. Sous le lit, une pantoufle.', breaks: 'Un seul oreiller. L\'autre est sous le lit, la taie déchirée à coups de dents.',
    type: 'spatiale', explain: 'Les deux oreillers étaient neufs et à leur place. L\'un d\'eux a été mordu, puis caché.',
  },
  {
    axis: 'methode', id: 'aiguille', others: ['oreiller', 'coup'], key: 'ampoules',
    paperTitle: 'Le cahier de l\'office', paper: 'Tenu par le service, à l\'arrivée en gare : « Office rangé. Glace cassée pour demain. Le pic à glace est essuyé, et pendu à son clou. »',
    traceTitle: 'Le pic à glace', text: 'Dans l\'office, au bout du couloir. Une pointe d\'acier, si fine qu\'elle laisse à peine une marque.',
    fits: 'Il pend à son clou, propre et sec. Dessous, un seau de glace, et l\'eau est claire.', breaks: 'Le clou est vide. Dessous, un seau de glace. Le pic est au fond, et l\'eau a rosi.',
    type: 'spatiale', explain: 'À l\'arrivée en gare, le pic était propre et à son clou. Depuis, quelqu\'un s\'en est servi, puis l\'a jeté dans le seau.',
  },
  {
    axis: 'methode', id: 'coup', others: ['oreiller', 'aiguille'], key: 'bronze',
    paperTitle: 'L\'inventaire du couloir', paper: 'Fait au départ de Paris : « Un Mercure de bronze, deux kilos, dans sa niche. Astiqué ce soir au chiffon, il brille comme un sou neuf. »',
    traceTitle: 'Le Mercure de bronze', text: 'Dans le couloir des cabines, le dieu des voyageurs, haut comme une bouteille. Tu approches la lampe.',
    fits: 'Pas une trace. Il brille de la tête aux pieds, et tu te vois dans le bronze.', breaks: 'Des traces de doigts partout. Un cheveu gris de Morvane colle au pied.',
    type: 'spatiale', explain: 'Le Mercure venait d\'être astiqué. Quelqu\'un l\'a pris à pleines mains, puis l\'a remis avec un cheveu gris au pied.',
  },
  {
    axis: 'mobile', id: 'vente', others: ['chantage', 'vol'], key: 'affaires',
    paperTitle: 'Une lettre de Morvane', paper: 'À son médecin, jamais postée : « Vous avez gagné. Je ne vends plus rien à personne. Je vais à Venise pour voir la lagune, et c\'est tout. »',
    traceTitle: 'La serviette de cuir', text: 'Elle ferme avec un code à trois chiffres. Morvane l\'avait écrit dessous, comme tout le monde.',
    fits: 'Une réservation d\'hôtel, avec vue sur la lagune, et un guide des églises.', breaks: 'Un contrat pour quarante canons, à signer demain à midi, à Venise.',
    type: 'motif', explain: 'Morvane n\'avait rien arrêté. Il allait vendre quarante canons le lendemain.',
  },
  {
    axis: 'mobile', id: 'chantage', others: ['vente', 'vol'], key: 'revenus',
    paperTitle: 'Le livre de comptes', paper: 'De la main de Morvane, en tête : « Ce qu\'on me verse chaque mois. » Dessous : « Les loyers de mes deux immeubles. Rien d\'autre. » C\'est souligné deux fois.',
    traceTitle: 'Le chapeau de Morvane', text: 'Un haut-de-forme, posé à l\'envers. La doublure de soie a été recousue avec du fil d\'une autre couleur.',
    fits: 'Dedans, un journal plié en quatre. Le chapeau était trop grand pour lui.', breaks: 'Dedans, des lettres volées. Au dos de chacune, une somme par mois.',
    type: 'motif', explain: 'Morvane touchait bien autre chose que des loyers : on le payait chaque mois pour qu\'il se taise.',
  },
  {
    axis: 'mobile', id: 'vol', others: ['vente', 'chantage'], key: 'diamant',
    paperTitle: 'Le papier de la douane', paper: 'Tamponné à trois heures, heure de la gare : « Vu : une bague dans son écrin, un diamant de douze carats. Le voyageur la range dans sa cabine. »',
    traceTitle: 'L\'écrin de velours', text: 'Il est au fond du tiroir, sous les mouchoirs de Morvane. Le ressort claque quand tu l\'ouvres.',
    fits: 'Le diamant est là. Sous ta lampe, il jette des éclats jusqu\'au plafond.', breaks: 'Le velours garde la marque d\'un anneau. Il n\'y a plus de bague.',
    type: 'motif', explain: 'Le douanier avait vu la bague à trois heures. Dix minutes plus tard, Morvane était mort, et la bague partie.',
  },
]

const roles = (id: string, list: Role[]) => ({ roles: { [id]: list } })
const LIES: Role[] = ['menteur', 'coupable']
/** À l'heure du train : le moment du crime, puis une heure plus tard. */
const NOW = { from: '26:00', to: '26:30' }
const LATER = { from: '27:00', to: '27:30' }
const anHourLater = (time: string): string => `${Number(time.slice(0, 2)) + 1}${time.slice(2)}`
const watchOf = (id: string): Clock => suspects.find((x) => x.id === id)!.watch

const suspectCards = suspects.flatMap(({ id, says, witness, claims }, i): Card[] => {
  const [now, later] = HALF[watchOf(witness.by)]
  return [
    { id: `dit-${id}`, kind: 'dit', title: 'Déclaration', speaker: id, pile: 1, versions: [
      { id: 'seule', text: says, facts: [{ key: `alibi-${id}`, ...NOW, value: 'vrai' }] }] },
    { id: `temoin-${id}`, kind: 'dit', sure: true, title: 'Témoignage', speaker: witness.by, pile: i % 2 === 0 ? 1 : 2, versions: [
      { id: 'a', when: roles(id, ['honnete']), text: `« ${later}, à ma montre, ${witness.saw} »`, facts: [{ key: `alibi-${id}`, ...LATER, value: 'faux' }] },
      { id: 'b', when: roles(id, LIES), text: `« ${now}, à ma montre, ${witness.saw} »`, facts: [{ key: `alibi-${id}`, ...NOW, value: 'faux' }] }] },
    { id: `aveu-${id}`, kind: 'dit', title: 'Nouvelle version', speaker: id, pile: 'aveu', versions: claims.map(({ place, says: text }) => (
      { id: place, when: { ...roles(id, LIES), tirage: DRAWS.flatMap(({ where }, n) => where[id] === place ? [n] : []) }, text, facts: [{ key: `lieu-${place}`, from: '26:05', to: '26:15', value: 'ouvert' }] })) },
  ]
})

/** Un lieu dont personne d'honnête ne parle est fermé tantôt à l'heure du crime, tantôt plus tard : son heure seule ne dit rien. */
const placeCards = places.map(({ id, title, at: [from, to], shut, text }, i): Card => ({ id: `trace-${id}`, kind: 'constat', title, pile: 2,
  versions: DRAWS.flatMap(({ where, clock: drawn, flip }, n) => {
    const who = Object.keys(where).find((x) => where[x] === id)!
    const clock = shut[drawn] ? drawn : 'gare'
    const [closed, closedLater] = shut[clock]!
    const honestNow = (i % 2 === 0) !== flip
    return [
      { id: `a${n}`, when: { ...roles(who, honestNow ? ['menteur'] : ['menteur', 'honnete']), tirage: [n] }, text: text(CLOCKS[clock], closedLater), facts: [{ key: `lieu-${id}`, from: anHourLater(from), to: anHourLater(to), value: 'ferme' }] },
      { id: `b${n}`, when: { ...roles(who, honestNow ? ['coupable', 'honnete'] : ['coupable']), tirage: [n] }, text: text(CLOCKS[clock], closed), facts: [{ key: `lieu-${id}`, from, to, value: 'ferme' }] },
    ]
  }) }))

const optionCards = options.flatMap(({ axis, id, others, key, paperTitle, paper, traceTitle, text, fits, breaks }): Card[] => [
  { id: `ecrit-${id}`, kind: 'dit', title: paperTitle, pile: axis === 'methode' ? 1 : 2, versions: [{ id: 'seule', text: paper, facts: [{ key, value: 'comme-ecrit' }] }] },
  { id: `constat-${id}`, kind: 'constat', title: traceTitle, pile: axis === 'methode' ? 2 : 1, versions: [
    { id: 'a', when: { [axis]: others }, text, detail: fits, facts: [{ key, value: 'comme-ecrit' }] },
    { id: 'b', when: { [axis]: [id] }, text, detail: breaks, facts: [{ key, value: 'autrement' }] }] },
])

/** Elle ne contredit rien. Sans elle, on ne sait pas de quelle heure parle un suspect. */
const watches: Card = { id: 'montres', kind: 'constat', title: 'Les cinq montres', pile: 1, first: true, versions: [{ id: 'seule', facts: [],
  text: 'À l\'heure de la gare : Irma, Lucien et Nora. À l\'heure du train, une heure de moins : Ada et Gaspard.',
  detail: 'Aucune n\'a été touchée depuis l\'arrivée du train.' }] }

const contradictions: Contradiction[] = [
  ...suspects.flatMap(({ id, witness, claims }): Contradiction[] => [
    { cards: [`dit-${id}`, `temoin-${id}`], type: 'chronologique', explain: witness.explain, opens: `aveu-${id}` },
    ...claims.map(({ place, explain }): Contradiction => ({ cards: [`aveu-${id}`, `trace-${place}`], type: 'chronologique', explain, proves: 'qui' }))]),
  ...options.map(({ axis, id, type, explain }): Contradiction => (
    { cards: [`ecrit-${id}`, `constat-${id}`], type, explain, proves: axis === 'methode' ? 'comment' : 'pourquoi' })),
]

const NAMES = [['irma', 'Irma Vasko', 'ancienne cantatrice'], ['lucien', 'Lucien Cassard', 'croupier à Monte-Carlo'], ['nora', 'Nora Kessel', 'joueuse d\'échecs'], ['ada', 'Ada Marin', 'photographe de presse'], ['gaspard', 'Gaspard Thiry', 'cuisinier du train']] as const

export const levant: Case = {
  id: 'levant', version: 3, news: 'un nouveau décor, une gare suisse, et une autre heure du crime.', title: 'L\'heure de trop', liars: 2, draws: DRAWS.length,
  colophon: {
    credits: [{ role: 'Textes et dessins', names: [{ name: 'Kestrafell, avec l\'aide de Claude' }] }],
    making: 'Titres en Limelight, texte en Jost. La couverture et les portraits imitent les affiches de voyage des années 30, et sont tracés par du code. Vallorbe et l\'heure d\'écart sont vraies. Les deux horloges sont inventées, d\'après celles de la gare de Bâle. Le crime aussi.',
    date: 'décembre 2026',
  },
  // Une affiche de voyage des années 30 : crème, noir et vermillon.
  look: { paper: '#f3e6c8', lead: '#17130f', soft: '#584a3a', edge: '#8a7048', white: '#fffaec', accent: '#a82a17', style: 'affiche' },
  summary: 'Un train de nuit bloqué à la frontière suisse, mars 1937',
  sound: 'rail',
  intro: 'Mars 1937. Le rapide de nuit Paris-Venise s\'arrête à Vallorbe, première gare suisse, aux portes de la vallée des horlogers. Plus loin, la montagne a glissé sur la voie. Dans le hall, deux horloges se touchent, la française et la suisse. Le train garde l\'heure française. Quand il dit deux heures, la gare dit trois heures. À trois heures dix à la gare, la vitre de la cabine 7 éclate. La porte n\'est pas fermée à clé. Edgar Morvane, marchand d\'armes, est au sol, au pied du lit. Il est seul, et il est mort. Cinq personnes ne dormaient pas. Judith Bastiac et toi, qui la secondes, passiez la nuit à l\'hôtel de la gare. Le chef de gare vient frapper à votre porte : la police et le médecin sont de l\'autre côté de l\'éboulement. Bastiac examine le corps à la lampe, et ne voit rien de net. Elle interdit qu\'on le déplace. Au petit jour, elle réunit les cinq dans le hall, sous les deux horloges.',
  advice: 'Deux heures dix au train, c\'est trois heures dix à la gare. Chaque montre suit l\'un ou l\'autre : ta première carte dit laquelle.',
  suspects: NAMES.map(([id, name, who]) => ({ id, name, who, mark: { text: `montre : ${watchOf(id)}`, short: watchOf(id) }, secret: suspects.find((x) => x.id === id)!.secret })),
  methods: [{ id: 'oreiller', name: 'Étouffé sous un oreiller' }, { id: 'aiguille', name: 'Percé au pic à glace' }, { id: 'coup', name: 'Frappé à la nuque' }],
  motives: [{ id: 'vente', name: 'Pour empêcher une vente d\'armes' }, { id: 'chantage', name: 'Pour ne plus payer un chantage' }, { id: 'vol', name: 'Pour prendre un diamant' }],
  cards: [...suspectCards, ...placeCards, ...optionCards, watches],
  contradictions,
  intrigues: [
    { id: 'disques', culprit: 'irma', method: 'aiguille', motive: 'chantage',
      story: 'Sur les derniers disques d\'Irma Vasko, la voix n\'est pas la sienne. Edgar Morvane le savait, et il se faisait payer chaque mois depuis neuf ans. À l\'arrêt, elle a pris le pic à glace dans l\'office. Elle a frappé à la cabine 7, l\'enveloppe à la main. Il a baissé les yeux pour compter les billets. Puis il est tombé contre la vitre.' },
    { id: 'bague', culprit: 'irma', method: 'oreiller', motive: 'vol',
      story: 'La bague avait été celle d\'Irma Vasko. Un hiver de misère, elle l\'avait vendue à Edgar Morvane pour le prix d\'un manteau. Hier soir, il l\'a montrée à toute la table. À l\'arrêt, elle est allée la reprendre. Il l\'a surprise, la main dans le tiroir, et il a ri. Il allait appeler. Elle a pris l\'oreiller. En se débattant, il a brisé la vitre.' },
    { id: 'dettes', culprit: 'lucien', method: 'coup', motive: 'vol',
      story: 'Lucien Cassard avait puisé dans la caisse du casino. On allait compter à la fin du mois. Un diamant de douze carats réglait tout. Pendant l\'arrêt, il est entré dans la cabine 7, le Mercure de bronze sous sa veste, au cas où. Edgar Morvane lui tournait le dos. Il regardait la gare, le front contre la vitre. Elle a éclaté sous le choc. Lucien a remis la statuette dans le couloir. Il a oublié de l\'essuyer.' },
    { id: 'canons', culprit: 'ada', method: 'oreiller', motive: 'vente',
      story: 'Ada Marin avait photographié un village après le passage des canons d\'Edgar Morvane. Il allait en vendre quarante autres. Elle est entrée pour copier le contrat et le publier. Il s\'est assis sur son lit, et il lui a proposé un bon prix pour ses photos. Elle a cessé d\'écouter, et elle a pris l\'oreiller. En se débattant, il a brisé la vitre.' },
    { id: 'deserteur', culprit: 'gaspard', method: 'coup', motive: 'chantage',
      story: 'En 1917, Gaspard Thiry a quitté sa tranchée et changé de nom. Edgar Morvane l\'avait reconnu, un soir, en goûtant sa sauce. Depuis, il se faisait payer. Cette nuit, il voulait le double. Gaspard a pris le Mercure du couloir et l\'a porté sous une serviette, comme un plat. Morvane est tombé contre la vitre. Pour une fois, il n\'a rien renvoyé.' },
    { id: 'gambit', culprit: 'nora', method: 'aiguille', motive: 'vente',
      story: 'Les quarante canons étaient pour l\'armée qui tient la ville du frère de Nora Kessel. Elle a cherché une autre solution depuis trois jours, comme devant un échiquier. Il n\'y en avait pas. Edgar Morvane lui avait promis une revanche. Il a ouvert sa porte et installé les pièces. Elle lui a laissé les blancs. Elle avait le pic à glace dans sa manche. En se levant, il est tombé contre la vitre.' },
  ],
}
