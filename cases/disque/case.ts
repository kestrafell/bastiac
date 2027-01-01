// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient les solutions. Ne le lis pas si tu veux jouer.
// Textes écrits avec l'aide de Claude.
import type { Card, Case, Contradiction, Role } from '../../engine/rules/types'

/*
 * Une couleur n'est pas une couleur. Sous une lampe rouge, le blanc paraît rouge et le bleu paraît noir. Sous une lampe bleue, c'est l'inverse.
 * Personne ne voit de visage : trop de fumée dans la salle, des cassettes trop floues derrière. On voit une silhouette, et sa couleur sous la lampe.
 * Le fait d'une carte est cette couleur vue. Il est calculé par `looks`, jamais écrit à la main : deux cartes se contredisent quand la lampe ne l'explique pas.
 * Un suspect ment sur lui-même, jamais sur un autre. Un innocent dit vrai dès la deuxième version. Un autre ment deux fois, comme le coupable : seule la dernière version les sépare.
 * Les cinq cassettes servent donc toutes : une pour le premier innocent, deux pour le second, deux pour le coupable.
 */
type Cloth = 'rouge' | 'bleu' | 'blanc'
type Lamp = 'rouge' | 'bleue' | 'noire'
type Seen = Cloth | 'noir'
/** La couleur d'un vêtement, vue sous une lampe. */
function looks(cloth: Cloth, lamp: Lamp): Seen {
  if (lamp === 'noire') return cloth === 'blanc' ? 'blanc' : 'noir'
  const tint = lamp === 'rouge' ? 'rouge' : 'bleu'
  return cloth === tint || cloth === 'blanc' ? tint : 'noir'
}
/** L'autre couleur possible sous cette lampe : quelqu'un d'autre était là. */
const other = (seen: Seen, lamp: Lamp): Seen => seen === 'noir' ? looks('blanc', lamp) : 'noir'
const WORDS: Record<Seen, string> = { rouge: 'en rouge', bleu: 'en bleu', noir: 'en noir', blanc: 'en blanc, et ça brillait' }

interface SuspectCards {
  id: string
  cloth: Cloth
  /** La lampe de l'endroit où il dit avoir passé le dernier morceau. */
  lamp: Lamp
  says: string
  /** Un autre suspect a regardé cet endroit. Il dit vrai. */
  witness: { by: string; saw: (color: string) => string; explain: string }
  /** Où il dit être allé ensuite, puis après un deuxième mensonge. Le tirage choisit l'endroit. */
  second: (where: string) => string
  last: (where: string) => string
  /** Pourquoi il mentait. Vrai pour tous les lieux. */
  secret: string
  again: string
}

const suspects: SuspectCards[] = [
  {
    id: 'franck', cloth: 'rouge', lamp: 'bleue',
    says: '« Le dernier morceau dure huit minutes. Je l\'ai lancé, puis j\'ai dansé tout seul sur la piste, jusqu\'à ce qu\'il saute. Danser, composer, choisir nos numéros au loto : ici, je fais tout. »',
    witness: { by: 'sylvain', saw: (color) => `« Au milieu du dernier morceau, j'ai regardé la piste, sous les lampes bleues. Une seule personne dansait. Je l'ai vue ${color}. »`,
      explain: 'Franck est en rouge. Sous les lampes bleues de la piste, il paraît noir. La personne qui dansait paraissait bleue : ce n\'était pas lui.' },
    second: (where) => `« Bon, je n'ai pas dansé. Quand le disque a sauté, j'étais ${where}. J'avais besoin de calme. Un disc-jockey, oui, je sais. »`,
    last: (where) => `« D'accord, là non plus. Quand le disque a sauté, j'étais ${where}, un casque sur les oreilles. C'est la vérité, et elle n'est pas glorieuse. »`,
    secret: 'Franck Dellis écoute de l\'opéra en cachette, un casque sur les oreilles. Depuis le début de la semaine, c\'est la mort d\'une reine, et il pleure à chaque fois. Au Tropique, personne ne devait savoir.',
    again: 'Il a menti deux fois pour une reine.',
  },
  {
    id: 'gisele', cloth: 'rouge', lamp: 'noire',
    says: '« Je viens chaque samedi depuis l\'ouverture. Avant, je chantais dans les bals. J\'ai passé tout le dernier morceau devant la glace du couloir, à refaire mes lèvres. Je connais ma bouche. »',
    witness: { by: 'monique', saw: (color) => `« Au milieu du dernier morceau, j'ai regardé le couloir, sous sa lumière noire. Une seule personne, devant la glace. Je l'ai vue ${color}. »`,
      explain: 'Gisèle est en rouge. Sous la lumière noire, seul le blanc brille. Devant la glace, il y avait quelqu\'un en blanc.' },
    second: (where) => `« Je n'étais pas devant la glace. Quand le disque a sauté, j'étais ${where}, mes chaussures à la main. Ne me demandez pas pourquoi. »`,
    last: (where) => `« Bon, j'ai dit n'importe quoi. Quand le disque a sauté, j'étais ${where}, et je comptais mes pas. N'allez pas le raconter. »`,
    secret: 'À soixante et un ans, Gisèle Pradier s\'est inscrite à un concours de rock. Elle répète ses pas loin des regards, là où personne ne peut rire. Le concours est dans trois semaines. Elle a déjà choisi la robe.',
    again: 'Elle a menti deux fois pour garder la surprise.',
  },
  {
    id: 'magali', cloth: 'bleu', lamp: 'rouge',
    says: '« Toutes les lampes d\'ici, c\'est moi, depuis neuf ans. Mon pupitre tourne tout seul à la fin. J\'ai passé tout le dernier morceau sur les banquettes, les pieds sur la table. »',
    witness: { by: 'gisele', saw: (color) => `« Au milieu du dernier morceau, j'ai regardé les banquettes, sous les lampes rouges. Une seule personne, affalée. Je l'ai vue ${color}. »`,
      explain: 'Magali est en bleu. Sous les lampes rouges des banquettes, elle paraît noire. La personne affalée paraissait rouge : ce n\'était pas elle.' },
    second: (where) => `« D'accord, j'ai bougé. Quand le disque a sauté, j'étais ${where}. Je quitte toujours la salle avant la fin. Ne riez pas. »`,
    last: (where) => `« Non, pas là-bas. Quand le disque a sauté, j'étais ${where}, juste sous la lampe. J'ai eu honte de dire pourquoi. Cette fois, c'est vrai. »`,
    secret: 'Magali Ferrer a peur du noir, depuis toujours. C\'est pour ça qu\'elle a mis des lampes jusque dans la cour. À la fin du dernier morceau, Jacky voulait que la salle s\'éteigne une seconde. Chaque nuit, elle s\'en va juste avant.',
    again: 'Elle a menti deux fois plutôt que de l\'avouer.',
  },
  {
    id: 'monique', cloth: 'bleu', lamp: 'bleue',
    says: '« Vingt ans que je garde et recouds vos manteaux. Les derniers pouvaient attendre. J\'ai écouté tout le dernier morceau sur le balcon, accoudée à la balustrade. Mes pieds me faisaient mal. »',
    witness: { by: 'franck', saw: (color) => `« Au milieu du dernier morceau, j'ai levé les yeux vers le balcon, sous ses lampes bleues. Une seule personne, accoudée. Je l'ai vue ${color}. »`,
      explain: 'Monique est en bleu. Sous les lampes bleues du balcon, elle reste bleue. La personne accoudée paraissait noire : ce n\'était pas elle.' },
    second: (where) => `« J'ai dit le balcon pour avoir la paix. Quand le disque a sauté, j'étais ${where}, avec une soucoupe. Cela ne regarde que moi. »`,
    last: (where) => `« Je vous ai menti, et je le referais. Quand le disque a sauté, j'étais ${where}, avec du lait. N'en demandez pas plus. »`,
    secret: 'Une chatte a eu quatre petits au Tropique, et elle les change de cachette sans arrêt. Monique Arnal leur porte une soucoupe de lait chaque nuit. Jacky ne voulait pas de bêtes chez lui. Le plus petit s\'appelle Jacky.',
    again: 'Elle a menti deux fois pour lui.',
  },
  {
    id: 'sylvain', cloth: 'blanc', lamp: 'rouge',
    says: '« J\'ai essuyé des verres pendant tout le dernier morceau, derrière le comptoir. Quatre-vingts verres. Les chiffres, je les retiens tous. Mon bar, je ne le quitte pas. »',
    witness: { by: 'magali', saw: (color) => `« Au milieu du dernier morceau, j'ai regardé le bar, sous les lampes rouges. Une seule personne, derrière le comptoir. Je l'ai vue ${color}. »`,
      explain: 'Sylvain est en blanc. Sous les lampes rouges du bar, il paraît rouge. La personne au comptoir paraissait noire : ce n\'était pas lui.' },
    second: (where) => `« Les verres, c'était plus tôt. Quand le disque a sauté, j'étais ${where}, le nez dans un cahier. Je préfère qu'on n'en parle pas. »`,
    last: (where) => `« J'ai dit le premier endroit venu. Quand le disque a sauté, j'étais ${where}, avec mon cahier et un crayon. Je n'ai pas envie qu'on l'ouvre. »`,
    secret: 'Sylvain Coste apprend à lire. Il a trente-quatre ans, et il retient toutes les commandes par cœur pour que personne ne le remarque. Le cahier vient du cours du soir. Il en est à la lettre R.',
    again: 'Il a menti deux fois pour qu\'on n\'ouvre pas le cahier.',
  },
]

/** Le patron filmait ses coulisses. Chaque cassette montre une silhouette à l'instant du crime, sous une lampe que le tirage choisit. */
interface Place { id: string; title: string; where: string; lamps: [Lamp, Lamp]; text: (lamp: string, color: string) => string }
const BULB: Record<Lamp, string> = { rouge: 'une lampe rouge', bleue: 'une lampe bleue', noire: 'un tube de lumière noire' }
const places: Place[] = [
  { id: 'reserve', title: 'Cassette 1 : la réserve', where: 'dans la réserve', lamps: ['noire', 'rouge'],
    text: (lamp, color) => `Des caisses jusqu'au plafond, et ${lamp}. Quand le disque saute, une seule personne est là, de dos. Un client, ou un des cinq ? À l'image, on la voit ${color}.` },
  { id: 'loge', title: 'Cassette 2 : la loge', where: 'dans la loge', lamps: ['rouge', 'bleue'],
    text: (lamp, color) => `Un placard, un lavabo, et ${lamp}. Quand le disque saute, une seule personne est là, baissée. Ce peut être un client. À l'image, on la voit ${color}.` },
  { id: 'escalier', title: 'Cassette 3 : l\'escalier de secours', where: 'dans l\'escalier de secours', lamps: ['bleue', 'noire'],
    text: (lamp, color) => `Des marches de béton, et ${lamp}. Quand le disque saute, une seule personne est là, dans un coin. Client ou suspect, on ne sait pas. À l'image, on la voit ${color}.` },
  { id: 'parking', title: 'Cassette 4 : le parking', where: 'sur le parking', lamps: ['rouge', 'bleue'],
    text: (lamp, color) => `Trois voitures, la nationale au fond, et ${lamp}. Quand le disque saute, une seule personne est là, au loin. Peut-être un client. À l'image, on la voit ${color}.` },
  { id: 'cour', title: 'Cassette 5 : la cour', where: 'dans la cour', lamps: ['bleue', 'rouge'],
    text: (lamp, color) => `Des poubelles, un vieux canapé, et ${lamp}. Quand le disque saute, une seule personne est là, penchée. Un des cinq, ou un client perdu. À l'image, on la voit ${color}.` },
]
/** L'ordre des cassettes : celle du premier innocent, les deux de celui qui ment deux fois, les deux du coupable. */
const ORDERS = [[0, 2, 4, 1, 3], [0, 3, 1, 4, 2]]
/** Un tirage choisit les lampes, et la première cassette de l'ordre. Chacun vient deux fois : le moteur lit dans sa parité lequel des innocents ment deux fois. */
const DRAWS = ORDERS.flatMap((order, set) => [0, 1, 2, 3, 4].flatMap((turn) => [0, 1].map(() => ({ set, order: order.map((x) => (x + turn) % 5) }))))
/** Les tirages où la place `rank` de cet ordre revient à cette cassette. */
const drawn = (rank: number, place: number, set: number): number[] => DRAWS.flatMap((d, n) => d.order[rank] === place && d.set === set ? [n] : [])

interface OptionCards {
  axis: 'methode' | 'mobile'
  id: string
  others: string[]
  key: string
  paper: string
  traceTitle: string
  text: string
  fits: string
  breaks: string
  type: Contradiction['type']
  explain: string
}

/** Ce que le patron a écrit. Une même feuille peut dire deux choses : il faut la relire. */
const papers: { id: string; pile: 1 | 2; title: string; text: string }[] = [
  { id: 'cabine', pile: 1, title: 'La fiche d\'entretien',
    text: 'Écrite par le patron, hier : « Cabine rangée. Six câbles, roulés et pendus à leurs crochets. Rampe de l\'escalier revissée. J\'ai tiré dessus de tout mon poids, elle n\'a pas bougé. »' },
  { id: 'bar', pile: 1, title: 'Le cahier du bar',
    text: 'Écrit par le patron, à minuit : « Le grand magnum de champagne est dans sa vitrine. On n\'y touche pas, il porte bonheur à la maison. »' },
  { id: 'journal', pile: 2, title: 'L\'article encadré',
    text: 'Dans l\'entrée, paru ce mois-ci. Jacky Vasseur : « Je signe pour dix ans de plus, tout le monde garde sa place. “Nuit de juin” ? Je l\'ai écrite tout seul, en une nuit, en 1971. »' },
  { id: 'loto', pile: 2, title: 'Le tableau du loto',
    text: 'Jacky et les cinq jouent une grille ensemble, chaque semaine. Il a écrit : « Mercredi, pas un bon numéro. On n\'a pas de chance. On recommence. »' },
]

const options: OptionCards[] = [
  {
    axis: 'methode', id: 'cable', others: ['magnum', 'chute'], key: 'cables',
    paper: 'cabine',
    traceTitle: 'Les crochets', text: 'Six crochets au mur de la cabine, un pour chaque câble. Tu comptes les câbles à la lampe de poche.',
    fits: 'Six câbles, bien roulés. Une étiquette avec un numéro pend à chacun.', breaks: 'Cinq câbles. Le sixième est derrière un ampli, des fils de soie accrochés dessus.',
    type: 'spatiale', explain: 'Hier, les six câbles étaient à leur place. Quelqu\'un en a pris un, et la soie vient de l\'écharpe de Jacky.',
  },
  {
    axis: 'methode', id: 'magnum', others: ['cable', 'chute'], key: 'magnum',
    paper: 'bar',
    traceTitle: 'La vitrine du bar', text: 'Une niche de verre, derrière le comptoir, avec une petite porte. Tu ouvres, et tu passes le doigt.',
    fits: 'Le magnum est là, sous sa poussière. Ton doigt laisse une trace bien nette.', breaks: 'Un rond sans poussière. Le magnum est au fond du bac à glaçons, l\'étiquette tachée.',
    type: 'spatiale', explain: 'À minuit, le magnum était dans sa vitrine. Quelqu\'un s\'en est servi, puis l\'a caché sous les glaçons.',
  },
  {
    axis: 'methode', id: 'chute', others: ['cable', 'magnum'], key: 'rampe',
    paper: 'cabine',
    traceTitle: 'L\'escalier de la cabine', text: 'Huit marches de fer, raides comme une échelle, et une rampe d\'un seul côté. Tu poses la main dessus.',
    fits: 'La rampe tient bon. Tu tires de toutes tes forces, elle ne bouge pas.', breaks: 'La rampe pend dans le vide. En haut, deux longues traces de semelles.',
    type: 'spatiale', explain: 'La rampe venait d\'être revissée, et elle était solide. Il a fallu une forte poussée pour l\'arracher.',
  },
  {
    axis: 'mobile', id: 'demolition', others: ['chanson', 'loto'], key: 'avenir',
    paper: 'journal',
    traceTitle: 'Le tiroir du bureau', text: 'Il est fermé à clé. La clé est collée dessous, avec du ruban adhésif.',
    fits: 'Un devis pour repeindre la façade, et des échantillons de moquette.', breaks: 'Un permis de démolir. À la place du Tropique, un supermarché.',
    type: 'motif', explain: 'Jacky promettait dix ans de plus, pour que personne ne parte trop tôt. En secret, il avait tout préparé pour raser le Tropique.',
  },
  {
    axis: 'mobile', id: 'chanson', others: ['demolition', 'loto'], key: 'auteur',
    paper: 'journal',
    traceTitle: 'La boîte à cigares', text: 'Pas de cigares. Une vieille bande magnétique, dans une enveloppe. Bastiac la fait passer dans la cabine.',
    fits: '« Nuit de juin », datée de 1971. C\'est Jacky, qui cherche ses mots.', breaks: '« Nuit de juin », datée de 1970. Une autre voix la chante en entier.',
    type: 'motif', explain: 'Jacky n\'a pas écrit la chanson en une nuit. Quelqu\'un d\'autre la chantait déjà un an plus tôt.',
  },
  {
    axis: 'mobile', id: 'loto', others: ['demolition', 'chanson'], key: 'grille',
    paper: 'loto',
    traceTitle: 'Le portefeuille de Jacky', text: 'Il était dans sa veste. Tu déplies le reçu du loto de mercredi, et Bastiac ouvre le journal.',
    fits: 'Aucun numéro n\'est bon. Derrière le reçu, une photo du Tropique en construction.', breaks: 'Les six numéros sont bons. Derrière le reçu, de la main de Jacky : « N\'en parler à personne. »',
    type: 'motif', explain: 'La grille avait gagné, et Jacky ne l\'avait dit à personne. Il voulait garder l\'argent de tous.',
  },
]

const roles = (id: string, list: Role[]) => ({ roles: { [id]: list } })
const LIES: Role[] = ['menteur', 'double', 'coupable']

const suspectCards = suspects.flatMap(({ id, cloth, lamp, says, witness, second, last }, i): Card[] => {
  const here = looks(cloth, lamp), stranger = other(here, lamp)
  return [
    { id: `dit-${id}`, kind: 'dit', title: 'Déclaration', speaker: id, pile: 1, versions: [
      { id: 'seule', text: says, facts: [{ key: `salle-${id}`, value: here }] }] },
    { id: `temoin-${id}`, kind: 'dit', sure: true, title: 'Témoignage', speaker: witness.by, pile: i % 2 === 0 ? 1 : 2, versions: [
      { id: 'a', when: roles(id, ['honnete']), text: witness.saw(WORDS[here]), facts: [{ key: `salle-${id}`, value: here }] },
      { id: 'b', when: roles(id, LIES), text: witness.saw(WORDS[stranger]), facts: [{ key: `salle-${id}`, value: stranger }] }] },
    ...([['aveu', second, { menteur: 0, double: 1, coupable: 3 }], ['dernier', last, { double: 2, coupable: 4 }]] as const).map(([name, says, ranks]): Card => (
      { id: `${name}-${id}`, kind: 'dit', title: name === 'aveu' ? 'Nouvelle version' : 'Troisième version', speaker: id, pile: 'aveu', versions: places.flatMap((place, at) => [0, 1].flatMap((set) => Object.entries(ranks).map(([role, rank]) => (
        { id: `${place.id}-${set}-${role}`, when: { ...roles(id, [role as Role]), tirage: drawn(rank, at, set) }, text: says(place.where), facts: [{ key: `lieu-${place.id}`, value: looks(cloth, place.lamps[set]) }] })))) })),
  ]
})

/** Une cassette donne raison à celui qui en parle, ou montre un client à sa place. */
const TRUE_RANKS: [Role, number, boolean][] = [['menteur', 0, true], ['double', 1, false], ['double', 2, true], ['coupable', 3, false], ['coupable', 4, false]]
const placeCards = places.map(({ id, title, lamps, text }, at): Card => ({ id: `trace-${id}`, kind: 'constat', title, pile: 2,
  versions: suspects.flatMap((who) => [0, 1].flatMap((set) => TRUE_RANKS.map(([role, rank, holds]) => {
    const lamp = lamps[set], his = looks(who.cloth, lamp), seen = holds ? his : other(his, lamp)
    return { id: `${who.id}-${set}-${rank}`, when: { ...roles(who.id, [role]), tirage: drawn(rank, at, set) }, text: text(BULB[lamp], seen === 'blanc' ? 'en blanc, et elle brille' : WORDS[seen]), facts: [{ key: `lieu-${id}`, value: seen }] }
  }))) }))

const paperCards = papers.map(({ id, pile, title, text }): Card => ({ id: `ecrit-${id}`, kind: 'dit', title, pile, versions: [{ id: 'seule', text, facts: options.filter((x) => x.paper === id).map(({ key }) => ({ key, value: 'comme-ecrit' })) }] }))

const optionCards = options.flatMap(({ axis, id, others, key, traceTitle, text, fits, breaks }): Card[] => [
  { id: `constat-${id}`, kind: 'constat', title: traceTitle, pile: axis === 'methode' ? 2 : 1, versions: [
    { id: 'a', when: { [axis]: others }, text, detail: fits, facts: [{ key, value: 'comme-ecrit' }] },
    { id: 'b', when: { [axis]: [id] }, text, detail: breaks, facts: [{ key, value: 'autrement' }] }] },
])

/** Elle ne contredit rien. Sans elle, on ne sait pas lire une couleur. */
const lamps: Card = { id: 'lampes', kind: 'constat', title: 'L\'essai des lampes', pile: 1, first: true, versions: [{ id: 'seule', facts: [],
  text: 'Lampe rouge : le blanc paraît rouge, le bleu paraît noir. Lampe bleue : le blanc paraît bleu, le rouge paraît noir. Lumière noire : le blanc brille, le reste paraît noir.',
  detail: 'Sous sa propre couleur, une tenue ne change pas.' }] }

const NAMES = [['franck', 'Franck Dellis', 'disc-jockey'], ['gisele', 'Gisèle Pradier', 'cliente de tous les samedis'], ['magali', 'Magali Ferrer', 'éclairagiste'], ['monique', 'Monique Arnal', 'tient le vestiaire'], ['sylvain', 'Sylvain Coste', 'barman']] as const

/** Ce que la cassette aurait dû montrer, selon la tenue. */
const SHOULD: Record<Cloth, string> = {
  rouge: 'Une tenue rouge reste rouge sous une lampe rouge, et paraît noire sous les autres.',
  bleu: 'Une tenue bleue reste bleue sous une lampe bleue, et paraît noire sous les autres.',
  blanc: 'Une tenue blanche prend la couleur de la lampe. Elle ne paraît jamais noire.',
}

const contradictions: Contradiction[] = [
  ...suspects.flatMap(({ id, cloth, witness }): Contradiction[] => [
    { cards: [`dit-${id}`, `temoin-${id}`], type: 'spatiale', explain: witness.explain, opens: `aveu-${id}` },
    ...places.flatMap((place): Contradiction[] => {
      const explain = `${SHOULD[cloth]} La personne filmée ${place.where} n'est pas ${NAMES.find((x) => x[0] === id)![1].split(' ')[0]}. C'est quelqu'un d'autre, sans doute un client.`
      return [{ cards: [`aveu-${id}`, `trace-${place.id}`], type: 'spatiale', explain, opens: `dernier-${id}` }, { cards: [`dernier-${id}`, `trace-${place.id}`], type: 'spatiale', explain, proves: 'qui' }]
    })]),
  ...options.map(({ axis, id, paper, type, explain }): Contradiction => (
    { cards: [`ecrit-${paper}`, `constat-${id}`], type, explain, proves: axis === 'methode' ? 'comment' : 'pourquoi' })),
]

export const disque: Case = {
  id: 'disque', version: 1, title: 'Le disque a sauté', liars: 2, twice: true, draws: DRAWS.length,
  colophon: {
    credits: [{ role: 'Textes et dessins', names: [{ name: 'Kestrafell, avec l\'aide de Claude' }] }],
    making: 'Titres en Monoton et Righteous, texte en Jost. La couverture et les portraits imitent les pochettes de disques des années 80, et sont tracés par du code. L\'effet des lampes sur les couleurs est vrai. Le Tropique, sa chanson et les gens sont inventés.',
    date: 'janvier 2027',
  },
  look: { paper: '#f6effa', lead: '#1b1030', soft: '#58476f', edge: '#8a74a8', white: '#ffffff', accent: '#b3126b', style: 'pochette' },
  summary: 'Une boîte de nuit au bord d\'une nationale, mars 1988',
  sound: 'basse',
  intro: 'Mars 1988. Le Tropique est une boîte de nuit, au bord d\'une nationale. Judith Bastiac et toi, qui la secondes, dormez à l\'hôtel d\'en face. Enfin, vous essayez. À cinq heures moins dix, pendant le dernier morceau, le disque saute. Il ne repart pas. Jacky Vasseur, le patron, était remonté dans sa cabine. Il est au pied du petit escalier, son écharpe de soie au cou. Il est mort. On court vous chercher. Il reste une dizaine de clients, et à cette heure-là, on en trouve partout, même derrière le bar. Mais la cabine ferme avec un code. Cinq personnes seulement le connaissent : quatre qui travaillent ici, et Gisèle, qui fait presque partie de la maison. Dans la salle, il y a trop de fumée pour voir un visage. Derrière, Jacky faisait tourner des caméras, mais l\'image est floue. Il reste les couleurs, et Magali, l\'éclairagiste, a mis des lampes de couleur partout, jusque dans la cour. Les gendarmes et le médecin n\'arriveront pas avant huit heures. Bastiac défend qu\'on touche au corps, fait rallumer la salle, et réunit les cinq sur la piste. Aucun ne s\'est changé, ni couvert, de toute la nuit.',
  advice: 'Une lampe change les couleurs. Avant de comparer deux cartes, regarde la tenue de la personne, puis la lampe. Ta première carte te dit ce que chaque lampe fait. Un inconnu peut être un client. Et se faire prendre deux fois ne fait pas de quelqu\'un un assassin.',
  suspects: NAMES.map(([id, name, who]) => {
    const { cloth, secret, again } = suspects.find((x) => x.id === id)!
    return { id, name, who, mark: { text: `tenue : ${cloth === 'bleu' ? 'bleue' : cloth === 'blanc' ? 'blanche' : cloth}`, short: cloth, own: true }, secret, again }
  }),
  methods: [{ id: 'cable', name: 'Étranglé avec un câble' }, { id: 'magnum', name: 'Frappé avec un magnum' }, { id: 'chute', name: 'Poussé du haut des marches' }],
  motives: [{ id: 'demolition', name: 'Pour empêcher une démolition' }, { id: 'chanson', name: 'Pour une chanson volée' }, { id: 'loto', name: 'Pour un billet de loto gagnant' }],
  cards: [...suspectCards, ...placeCards, ...paperCards, ...optionCards, lamps],
  contradictions,
  replies: suspects.flatMap(({ id }): NonNullable<Case['replies']> => [
    { cards: [`dit-${id}`, `temoin-${id}`], text: 'Regarde la lampe avant la couleur. Sous celle-là, sa tenue paraît bien comme ça.' },
    ...places.flatMap((place) => ['aveu', 'dernier'].map((name) => ({ cards: [`${name}-${id}`, `trace-${place.id}`] as [string, string],
      text: 'Une cassette ne contredit que quelqu\'un qui dit avoir été à cet endroit. Et là encore, regarde la lampe. Il reste une dizaine de clients, dans toutes les couleurs.' }))),
  ]).concat([{ cards: ['dit-sylvain', 'constat-magnum'], text: 'Être derrière le comptoir, ce n\'est pas surveiller la vitrine. Il ne dit rien du magnum.', free: true }]),
  intrigues: [
    { id: 'bande', culprit: 'franck', method: 'cable', motive: 'chanson',
      story: 'À dix-huit ans, Franck Dellis avait envoyé une bande à Jacky Vasseur. Un an plus tard, sa chanson passait à la radio, signée Jacky. Personne ne l\'a cru. Cette nuit, il a retrouvé la bande dans une boîte à cigares. Il l\'y a laissée, pour qu\'on la trouve. Il est remonté dans la cabine, et il a décroché un câble. Jacky fredonnait le refrain. Il est tombé contre la platine, puis au bas des marches. Le casque existe : il écoute de l\'opéra en cachette. Mais pas cette nuit-là.' },
    { id: 'grille', culprit: 'franck', method: 'chute', motive: 'loto',
      story: 'C\'est Franck Dellis qui choisissait les numéros : les places au Top 50 de ses six disques préférés. Jeudi, il les a lus dans le journal. Il a attendu deux jours que Jacky Vasseur annonce la nouvelle. Cette nuit, il lui a posé la question en haut des marches. Jacky a dit qu\'on n\'avait pas de chance, et il a souri. Franck l\'a poussé. Jacky s\'est retenu à la platine, puis à la rampe. Aucune des deux n\'a tenu. Le casque existe : il écoute de l\'opéra en cachette. Mais pas cette nuit-là.' },
    { id: 'manteaux', culprit: 'monique', method: 'chute', motive: 'demolition',
      story: 'Monique Arnal tenait le vestiaire depuis vingt ans. Dans la poche d\'un manteau à recoudre, elle a trouvé une copie du permis de démolir. C\'était le manteau de Jacky Vasseur. Elle est montée lui parler. Il lui a dit qu\'à son âge, elle serait mieux chez elle. Il tournait le dos aux marches. Elle n\'a poussé qu\'une fois. Il a voulu se rattraper à la platine, puis à la rampe. La rampe a cédé, et il est tombé. La soucoupe, c\'est pour une chatte et ses petits, cachés au Tropique. Cette nuit-là, ils l\'ont attendue.' },
    { id: 'tournee', culprit: 'sylvain', method: 'magnum', motive: 'loto',
      story: 'Sylvain Coste ne lit pas bien, mais les numéros, il les connaît par cœur. Mercredi, à la radio, il les a entendus, tous les six. Jacky Vasseur a juré que la grille avait perdu. Il pensait que Sylvain n\'irait pas vérifier. Sylvain a pris le magnum qui portait bonheur, et il est monté trinquer. Jacky n\'a pas vu qu\'il n\'apportait pas de verres. Il est tombé contre la platine, puis au bas des marches. Sylvain a caché la bouteille sous les glaçons pendant que tout le monde courait vers la cabine. Le cahier existe : il apprend à lire. Cette nuit-là, il ne l\'a pas ouvert.' },
    { id: 'projecteurs', culprit: 'magali', method: 'cable', motive: 'demolition',
      story: 'Magali Ferrer avait accroché chaque lampe du Tropique, une par une, pendant neuf ans. Un homme est venu mesurer la salle, et il lui a parlé du supermarché. Elle a demandé à Jacky Vasseur de sauver au moins les lampes. Il a répondu qu\'elles partaient avec les murs, et il s\'est tourné vers la piste. Un câble était à portée de main. Il est tombé contre la platine, puis au bas des marches. Elle a vraiment peur du noir. Cette nuit-là, elle n\'y a pas pensé.' },
    { id: 'refrain', culprit: 'gisele', method: 'magnum', motive: 'chanson',
      story: 'En 1970, Gisèle Pradier chantait dans les bals. « Nuit de juin » était à elle. Jacky Vasseur lui avait emprunté la bande pour une semaine. Elle venait chaque samedi lui demander son nom sur la plaque. Cette nuit, elle est montée avec le magnum, pour fêter enfin ce nom. Il a encore promis pour samedi prochain, et il s\'est remis à fredonner. Il est tombé contre la platine, puis au bas des marches. Gisèle a caché la bouteille sous les glaçons pendant que tout le monde courait vers la cabine. Le disque avait sauté au milieu du refrain. Ses pas, elle les compte vraiment, pour un concours de rock. Mais pas cette nuit-là.' },
  ],
}
