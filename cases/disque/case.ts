// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient les solutions. Ne le lis pas si tu veux jouer.
// Textes écrits avec l'aide de Claude.
import type { Card, Case, Contradiction, Role } from '../../engine/rules/types'

/*
 * Une couleur n'est pas une couleur. Sous une lampe rouge, le blanc paraît rouge et le bleu paraît noir. Sous une lampe bleue, c'est l'inverse.
 * Personne ne voit de visage : trop de fumée dans la salle, des cassettes trop floues derrière. On voit une silhouette, et sa couleur sous la lampe.
 * Le fait d'une carte est cette couleur vue. Il est calculé par `looks`, jamais écrit à la main : deux cartes se contredisent quand la lampe ne l'explique pas.
 * Un suspect ment sur lui-même, jamais sur un autre. La deuxième version d'un innocent tient, celle du coupable tombe.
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
  /** Où il dit être allé dans sa deuxième version. Le tirage choisit. */
  claims: { place: string; says: string }[]
  /** Pourquoi il mentait. Vrai pour tous ses lieux. */
  secret: string
}

const suspects: SuspectCards[] = [
  {
    id: 'franck', cloth: 'rouge', lamp: 'bleue',
    says: '« Le dernier morceau dure huit minutes. Je l\'ai lancé, puis je suis descendu danser, tout seul sur la piste, jusqu\'à ce qu\'il saute. Jacky est monté dans la cabine après moi. »',
    witness: { by: 'sylvain', saw: (color) => `« Pendant le dernier morceau, j'ai regardé la piste, sous les lampes bleues. Une seule personne dansait. Je l'ai vue ${color}. »`,
      explain: 'Franck est en rouge. Sous les lampes bleues de la piste, il paraît noir. La personne qui dansait paraissait bleue : ce n\'était pas lui.' },
    claims: [
      { place: 'reserve', says: '« Bon, je n\'ai pas dansé. Quand le disque a sauté, j\'étais dans la réserve, assis sur une caisse de sodas. J\'avais besoin de calme. Un disc-jockey, oui, je sais. »' },
      { place: 'parking', says: '« Bon, je n\'ai pas dansé. Quand le disque a sauté, j\'étais sur le parking, appuyé à ma voiture. J\'avais besoin de calme. Un disc-jockey, oui, je sais. »' },
    ],
    secret: 'Franck Dellis écoute de l\'opéra en cachette, un casque sur les oreilles. Depuis le début de la semaine, c\'est la mort d\'une reine, et il pleure à chaque fois. Au Tropique, personne ne devait savoir.',
  },
  {
    id: 'gisele', cloth: 'rouge', lamp: 'noire',
    says: '« Je viens chaque samedi depuis l\'ouverture. Tout le dernier morceau, j\'étais devant la glace du couloir, à refaire mes lèvres. On n\'y voit rien, mais je connais ma bouche. »',
    witness: { by: 'monique', saw: (color) => `« Pendant le dernier morceau, j'ai regardé le couloir, sous sa lumière noire. Une seule personne, devant la glace. Je l'ai vue ${color}. »`,
      explain: 'Gisèle est en rouge. Sous la lumière noire, seul le blanc brille. Devant la glace, il y avait quelqu\'un en blanc.' },
    claims: [
      { place: 'parking', says: '« Je n\'étais pas devant la glace. Quand le disque a sauté, je marchais sur le parking, mes chaussures à la main. Ne me demandez pas pourquoi. »' },
      { place: 'reserve', says: '« Je n\'étais pas devant la glace. Quand le disque a sauté, j\'étais dans la réserve, mes chaussures à la main. Ne me demandez pas pourquoi. »' },
      { place: 'escalier', says: '« Je n\'étais pas devant la glace. Quand le disque a sauté, j\'étais dans l\'escalier de secours, mes chaussures à la main. Ne me demandez pas pourquoi. »' },
    ],
    secret: 'À soixante et un ans, Gisèle Pradier s\'est inscrite à un concours de rock. Elle répète ses pas loin des regards, là où personne ne peut rire. Le concours est dans trois semaines. Elle a déjà choisi la robe.',
  },
  {
    id: 'magali', cloth: 'bleu', lamp: 'rouge',
    says: '« Toutes les lampes d\'ici, c\'est moi. Mon pupitre tourne tout seul à la fin. J\'ai passé le dernier morceau sur les banquettes, les pieds sur la table. »',
    witness: { by: 'gisele', saw: (color) => `« Pendant le dernier morceau, j'ai regardé les banquettes, sous les lampes rouges. Une seule personne, affalée. Je l'ai vue ${color}. »`,
      explain: 'Magali est en bleu. Sous les lampes rouges des banquettes, elle paraît noire. La personne affalée paraissait rouge : ce n\'était pas elle.' },
    claims: [
      { place: 'escalier', says: '« D\'accord, j\'ai bougé. Quand le disque a sauté, j\'étais dans l\'escalier de secours, ma lampe de poche éteinte à la main. Je sors toujours avant la fin. Ne riez pas. »' },
      { place: 'parking', says: '« D\'accord, j\'ai bougé. Quand le disque a sauté, j\'étais sur le parking, ma lampe de poche éteinte à la main. Je sors toujours avant la fin. Ne riez pas. »' },
    ],
    secret: 'Magali Ferrer a peur du noir, depuis toujours. C\'est pour ça qu\'elle a mis des lampes jusque dans la cour. À la fin du dernier morceau, la salle s\'éteint une seconde. Chaque nuit, elle sort juste avant.',
  },
  {
    id: 'monique', cloth: 'bleu', lamp: 'bleue',
    says: '« Il restait dix manteaux à rendre, ils pouvaient attendre. J\'ai écouté tout le dernier morceau sur le balcon, accoudée à la balustrade. Mes pieds me faisaient mal. »',
    witness: { by: 'franck', saw: (color) => `« Pendant le dernier morceau, j'ai levé les yeux vers le balcon, sous ses lampes bleues. Une seule personne, accoudée. Je l'ai vue ${color}. »`,
      explain: 'Monique est en bleu. Sous les lampes bleues du balcon, elle reste bleue. La personne accoudée paraissait noire : ce n\'était pas elle.' },
    claims: [
      { place: 'cour', says: '« J\'ai dit le balcon pour avoir la paix. Quand le disque a sauté, j\'étais dans la cour, derrière les poubelles, avec une soucoupe. Cela ne regarde que moi. »' },
      { place: 'loge', says: '« J\'ai dit le balcon pour avoir la paix. Quand le disque a sauté, j\'étais dans la loge, à genoux devant le placard, avec une soucoupe. Cela ne regarde que moi. »' },
    ],
    secret: 'Une chatte a eu quatre petits au Tropique, et elle les change de cachette sans arrêt. Monique Arnal les nourrit chaque nuit. Jacky ne voulait pas de bêtes chez lui. Le plus petit s\'appelle Jacky.',
  },
  {
    id: 'sylvain', cloth: 'blanc', lamp: 'rouge',
    says: '« Mon bar, je ne le quitte pas. J\'ai essuyé des verres pendant tout le dernier morceau, derrière le comptoir. Il y en avait quatre-vingts. Je les compte, ça passe le temps. »',
    witness: { by: 'magali', saw: (color) => `« Pendant le dernier morceau, j'ai regardé le bar, sous les lampes rouges. Une seule personne, derrière le comptoir. Je l'ai vue ${color}. »`,
      explain: 'Sylvain est en blanc. Sous les lampes rouges du bar, il paraît rouge. La personne au comptoir paraissait noire : ce n\'était pas lui.' },
    claims: [
      { place: 'loge', says: '« Les verres, c\'était plus tôt. Quand le disque a sauté, j\'étais dans la loge, le nez dans un cahier. Il n\'y a rien d\'autre à dire. Je préfère qu\'on n\'en parle pas. »' },
      { place: 'cour', says: '« Les verres, c\'était plus tôt. Quand le disque a sauté, j\'étais dans la cour, le nez dans un cahier. Il n\'y a rien d\'autre à dire. Je préfère qu\'on n\'en parle pas. »' },
    ],
    secret: 'Sylvain Coste apprend à lire. Il a trente-quatre ans, et il retient toutes les commandes par cœur pour que personne ne le remarque. Le cahier vient du cours du soir. Il en est à la lettre R.',
  },
]

/** Le lieu dont parle chaque suspect. Un lieu ne sert jamais à deux suspects à la fois. */
const WHERE: Record<string, string>[] = [
  { franck: 'reserve', sylvain: 'loge', magali: 'escalier', gisele: 'parking', monique: 'cour' },
  { franck: 'parking', sylvain: 'cour', magali: 'escalier', gisele: 'reserve', monique: 'loge' },
  { franck: 'reserve', sylvain: 'loge', magali: 'parking', gisele: 'escalier', monique: 'cour' },
  { franck: 'reserve', sylvain: 'cour', magali: 'parking', gisele: 'escalier', monique: 'loge' },
  { franck: 'reserve', sylvain: 'cour', magali: 'escalier', gisele: 'parking', monique: 'loge' },
  { franck: 'parking', sylvain: 'loge', magali: 'escalier', gisele: 'reserve', monique: 'cour' },
]

/** Le patron filmait ses coulisses. Chaque cassette montre une silhouette à l'instant du crime, sous une lampe que le tirage choisit. */
interface Place { id: string; title: string; lamps: [Lamp, Lamp]; text: (lamp: string, color: string) => string }
const BULB: Record<Lamp, string> = { rouge: 'une lampe rouge', bleue: 'une lampe bleue', noire: 'un tube de lumière noire' }
const places: Place[] = [
  { id: 'reserve', title: 'Cassette 1 : la réserve', lamps: ['noire', 'rouge'],
    text: (lamp, color) => `Des caisses jusqu'au plafond, et ${lamp}. Quand le disque saute, une seule personne est là, de dos. À l'image, on la voit ${color}.` },
  { id: 'loge', title: 'Cassette 2 : la loge', lamps: ['rouge', 'bleue'],
    text: (lamp, color) => `Un placard, un lavabo, et ${lamp}. Quand le disque saute, une seule personne est là, baissée. À l'image, on la voit ${color}.` },
  { id: 'escalier', title: 'Cassette 3 : l\'escalier de secours', lamps: ['bleue', 'noire'],
    text: (lamp, color) => `Des marches de béton, et ${lamp}. Quand le disque saute, une seule personne est là, dans un coin. À l'image, on la voit ${color}.` },
  { id: 'parking', title: 'Cassette 4 : le parking', lamps: ['rouge', 'bleue'],
    text: (lamp, color) => `Trois voitures, la nationale au fond, et ${lamp}. Quand le disque saute, une seule personne est là, au loin. À l'image, on la voit ${color}.` },
  { id: 'cour', title: 'Cassette 5 : la cour', lamps: ['bleue', 'rouge'],
    text: (lamp, color) => `Des poubelles, un vieux canapé, et ${lamp}. Quand le disque saute, une seule personne est là, penchée. À l'image, on la voit ${color}.` },
]
/** Un tirage croise trois choix sans lien entre eux : qui parle de quel lieu, les lampes, et ce que montrent les cassettes dont personne ne parle. */
const DRAWS = [0, 1].flatMap((flip) => [0, 1].flatMap((set) => WHERE.map((where) => ({ where, set, flip }))))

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
    axis: 'methode', id: 'cable', others: ['magnum', 'chute'], key: 'cables',
    paperTitle: 'La liste de la cabine', paper: 'Affichée près des platines, et cochée à l\'ouverture : « Six câbles, roulés et pendus à leurs crochets. Rien ne traîne par terre. »',
    traceTitle: 'Les crochets', text: 'Six crochets au mur de la cabine, un pour chaque câble. Tu comptes les câbles à la lampe de poche.',
    fits: 'Six câbles, bien roulés. Une étiquette avec un numéro pend à chacun.', breaks: 'Cinq câbles. Le sixième est derrière un ampli, des fils de soie accrochés dessus.',
    type: 'spatiale', explain: 'À l\'ouverture, les six câbles étaient à leur place. Quelqu\'un en a pris un, et la soie vient de l\'écharpe de Jacky.',
  },
  {
    axis: 'methode', id: 'magnum', others: ['cable', 'chute'], key: 'magnum',
    paperTitle: 'Le cahier du bar', paper: 'Écrit par le patron, à minuit : « Le grand magnum de champagne est dans sa vitrine. On n\'y touche pas, il porte bonheur à la maison. »',
    traceTitle: 'La vitrine du bar', text: 'Une niche de verre, derrière le comptoir, avec une petite serrure. Tu ouvres, et tu passes le doigt.',
    fits: 'Le magnum est là, sous sa poussière. Ton doigt laisse une trace bien nette.', breaks: 'Un rond sans poussière. Le magnum est au fond du bac à glaçons, l\'étiquette tachée.',
    type: 'spatiale', explain: 'À minuit, le magnum était dans sa vitrine. Quelqu\'un s\'en est servi, puis l\'a caché sous les glaçons.',
  },
  {
    axis: 'methode', id: 'chute', others: ['cable', 'magnum'], key: 'rampe',
    paperTitle: 'Le carnet d\'entretien', paper: 'Écrit par le patron, hier : « Rampe de la cabine revissée. J\'ai tiré dessus de tout mon poids, elle n\'a pas bougé. »',
    traceTitle: 'L\'escalier de la cabine', text: 'Huit marches de fer, raides comme une échelle, et une rampe d\'un seul côté. Tu poses la main dessus.',
    fits: 'La rampe tient bon. En haut, un verre vide est resté sur la dernière marche.', breaks: 'La rampe pend dans le vide. En haut, deux longues traces de semelles.',
    type: 'spatiale', explain: 'La rampe venait d\'être revissée, et elle était solide. Il a fallu une forte poussée pour l\'arracher.',
  },
  {
    axis: 'mobile', id: 'demolition', others: ['chanson', 'loto'], key: 'avenir',
    paperTitle: 'Un mot pour le personnel', paper: 'De la main du patron, sur la porte du vestiaire : « On ne ferme pas ! J\'ai signé pour dix ans de plus. Tout le monde garde sa place. Et souriez. »',
    traceTitle: 'Le tiroir du bureau', text: 'Il est fermé à clé. La clé est collée dessous, avec du ruban adhésif.',
    fits: 'Un devis pour repeindre la façade, et des échantillons de moquette.', breaks: 'Un permis de démolir. À la place du Tropique, un supermarché.',
    type: 'motif', explain: 'Jacky promettait dix ans de plus. En secret, il avait tout préparé pour raser le Tropique.',
  },
  {
    axis: 'mobile', id: 'chanson', others: ['demolition', 'loto'], key: 'auteur',
    paperTitle: 'Le disque d\'or', paper: 'Encadré dans l\'entrée : « Nuit de juin, 1971. Paroles et musique : Jacky Vasseur, tout seul, en une nuit. » C\'est lui qui a fait graver la plaque.',
    traceTitle: 'La boîte à cigares', text: 'Pas de cigares. Une vieille bande magnétique, dans une enveloppe. Bastiac la fait passer dans la cabine.',
    fits: '« Nuit de juin, premier essai. » C\'est la voix de Jacky, qui cherche ses mots.', breaks: '« Nuit de juin », datée de 1970. Une autre voix la chante en entier.',
    type: 'motif', explain: 'Jacky n\'a pas écrit la chanson en une nuit. Quelqu\'un d\'autre la chantait déjà un an plus tôt.',
  },
  {
    axis: 'mobile', id: 'loto', others: ['demolition', 'chanson'], key: 'grille',
    paperTitle: 'Le tableau du loto', paper: 'Jacky et les cinq jouent une grille ensemble, chaque semaine. Il a écrit : « Mercredi, pas un bon numéro. On n\'a pas de chance. On recommence. »',
    traceTitle: 'Le portefeuille de Jacky', text: 'Il était dans sa veste. Tu déplies le reçu du loto de mercredi, et Bastiac ouvre le journal.',
    fits: 'Aucun numéro n\'est bon. Derrière le reçu, une photo du Tropique en construction.', breaks: 'Les six numéros sont bons. Derrière le reçu, de la main de Jacky : « N\'en parler à personne. »',
    type: 'motif', explain: 'La grille avait gagné, et Jacky ne l\'avait dit à personne. Il voulait garder l\'argent de tous.',
  },
]

const roles = (id: string, list: Role[]) => ({ roles: { [id]: list } })
const LIES: Role[] = ['menteur', 'coupable']

const suspectCards = suspects.flatMap(({ id, cloth, lamp, says, witness, claims }, i): Card[] => {
  const here = looks(cloth, lamp), stranger = other(here, lamp)
  return [
    { id: `dit-${id}`, kind: 'dit', title: 'Déclaration', speaker: id, pile: 1, versions: [
      { id: 'seule', text: says, facts: [{ key: `salle-${id}`, value: here }] }] },
    { id: `temoin-${id}`, kind: 'dit', sure: true, title: 'Témoignage', speaker: witness.by, pile: i % 2 === 0 ? 1 : 2, versions: [
      { id: 'a', when: roles(id, ['honnete']), text: witness.saw(WORDS[here]), facts: [{ key: `salle-${id}`, value: here }] },
      { id: 'b', when: roles(id, LIES), text: witness.saw(WORDS[stranger]), facts: [{ key: `salle-${id}`, value: stranger }] }] },
    { id: `aveu-${id}`, kind: 'dit', title: 'Nouvelle version', speaker: id, pile: 'aveu', versions: claims.flatMap(({ place, says: text }) => [0, 1].map((set) => {
      const bulb = places.find((x) => x.id === place)!.lamps[set]
      return { id: `${place}-${bulb}`, when: { ...roles(id, LIES), tirage: DRAWS.flatMap((d, n) => d.where[id] === place && d.set === set ? [n] : []) }, text, facts: [{ key: `lieu-${place}`, value: looks(cloth, bulb) }] }
    })) },
  ]
})

/** Une cassette dont parle un innocent lui donne raison. Celle du coupable montre quelqu'un d'autre. Celles des honnêtes montrent un client, d'une couleur ou de l'autre. */
const placeCards = places.map(({ id, title, lamps, text }, i): Card => ({ id: `trace-${id}`, kind: 'constat', title, pile: 2,
  versions: DRAWS.flatMap(({ where, set, flip }, n) => {
    const who = suspects.find((x) => where[x.id] === id)!
    const lamp = lamps[set]
    const same = looks(who.cloth, lamp), stranger = other(same, lamp)
    const clientSame = (i + flip) % 2 === 0
    const show = (v: string, list: Role[], seen: Seen) => ({ id: `${v}${n}`, when: { ...roles(who.id, list), tirage: [n] }, text: text(BULB[lamp], seen === 'blanc' ? 'en blanc, et elle brille' : WORDS[seen]), facts: [{ key: `lieu-${id}`, value: seen }] })
    return [show('a', clientSame ? ['menteur', 'honnete'] : ['menteur'], same), show('b', clientSame ? ['coupable'] : ['coupable', 'honnete'], stranger)]
  }) }))

const optionCards = options.flatMap(({ axis, id, others, key, paperTitle, paper, traceTitle, text, fits, breaks }): Card[] => [
  { id: `ecrit-${id}`, kind: 'dit', title: paperTitle, pile: axis === 'methode' ? 1 : 2, versions: [{ id: 'seule', text: paper, facts: [{ key, value: 'comme-ecrit' }] }] },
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
  ...suspects.flatMap(({ id, cloth, witness, claims }): Contradiction[] => [
    { cards: [`dit-${id}`, `temoin-${id}`], type: 'spatiale', explain: witness.explain, opens: `aveu-${id}` },
    ...claims.map(({ place }): Contradiction => ({ cards: [`aveu-${id}`, `trace-${place}`], type: 'spatiale', proves: 'qui',
      explain: `${SHOULD[cloth]} Sur la cassette, ce n'est donc pas ${NAMES.find((x) => x[0] === id)![1].split(' ')[0]}.` }))]),
  ...options.map(({ axis, id, type, explain }): Contradiction => (
    { cards: [`ecrit-${id}`, `constat-${id}`], type, explain, proves: axis === 'methode' ? 'comment' : 'pourquoi' })),
]

export const disque: Case = {
  id: 'disque', version: 1, title: 'Le disque a sauté', liars: 2, draws: DRAWS.length,
  colophon: {
    credits: [{ role: 'Textes et dessins', names: [{ name: 'Kestrafell, avec l\'aide de Claude' }] }],
    making: 'Titres en Monoton et Righteous, texte en Jost. La couverture et les portraits imitent les pochettes de disques des années 80, et sont tracés par du code. L\'effet des lampes sur les couleurs est vrai. Le Tropique, sa chanson et les gens sont inventés.',
    date: 'janvier 2027',
  },
  look: { paper: '#f6effa', lead: '#1b1030', soft: '#58476f', edge: '#8a74a8', white: '#ffffff', accent: '#b3126b', style: 'pochette' },
  summary: 'Une boîte de nuit au bord d\'une nationale, mars 1988',
  sound: 'basse',
  intro: 'Mars 1988. Le Tropique est une boîte de nuit, au bord d\'une nationale. Judith Bastiac et toi, qui la secondes, dormez à l\'hôtel d\'en face. Enfin, vous essayez. À cinq heures moins dix, pendant le dernier morceau, le disque saute. Il ne repart pas. Jacky Vasseur, le patron, est au pied du petit escalier de sa cabine, son écharpe de soie au cou. Il est mort. On court vous chercher. Il reste une dizaine de clients, mais la cabine ferme avec un code, et cinq personnes seulement le connaissent. Dans la salle, il y a trop de fumée pour voir un visage. Derrière, Jacky faisait tourner des caméras, mais l\'image est floue. Il reste les couleurs, et Magali, l\'éclairagiste, a mis des lampes de couleur partout, jusque dans la cour. Les gendarmes et le médecin n\'arriveront pas avant huit heures. Bastiac défend qu\'on touche au corps, fait rallumer la salle, et réunit les cinq sur la piste. Aucun ne s\'est changé, ni couvert, de toute la nuit.',
  advice: 'Une lampe change les couleurs. Avant de comparer deux cartes, regarde la tenue de la personne, puis la lampe. Ta première carte te dit ce que chaque lampe fait.',
  suspects: NAMES.map(([id, name, who]) => {
    const { cloth, secret } = suspects.find((x) => x.id === id)!
    return { id, name, who, mark: { text: `tenue : ${cloth === 'bleu' ? 'bleue' : cloth === 'blanc' ? 'blanche' : cloth}`, short: cloth, own: true }, secret }
  }),
  methods: [{ id: 'cable', name: 'Étranglé avec un câble' }, { id: 'magnum', name: 'Frappé avec un magnum' }, { id: 'chute', name: 'Poussé du haut des marches' }],
  motives: [{ id: 'demolition', name: 'Pour empêcher une démolition' }, { id: 'chanson', name: 'Pour une chanson volée' }, { id: 'loto', name: 'Pour un billet de loto gagnant' }],
  cards: [...suspectCards, ...placeCards, ...optionCards, lamps],
  contradictions,
  replies: suspects.flatMap(({ id, claims }): NonNullable<Case['replies']> => [
    { cards: [`dit-${id}`, `temoin-${id}`], text: 'Regarde la lampe avant la couleur. Sous celle-là, sa tenue paraît bien comme ça.' },
    ...claims.map(({ place }) => ({ cards: [`aveu-${id}`, `trace-${place}`] as [string, string], text: 'Regarde d\'abord le lieu, puis la lampe. Cette cassette ne prouve rien contre cette version.' })),
  ]).concat([{ cards: ['dit-sylvain', 'constat-magnum'], text: 'Être derrière le comptoir, ce n\'est pas surveiller la vitrine. Il ne dit rien du magnum.', free: true }]),
  intrigues: [
    { id: 'bande', culprit: 'franck', method: 'cable', motive: 'chanson',
      story: 'À dix-huit ans, Franck Dellis avait envoyé une bande à Jacky Vasseur. Un an plus tard, sa chanson passait à la radio, signée Jacky. Personne ne l\'a cru. Cette nuit, il a retrouvé la bande dans une boîte à cigares. Il est remonté dans la cabine, et il a décroché un câble. Jacky fredonnait le refrain. Il est tombé contre la platine, puis au bas des marches.' },
    { id: 'grille', culprit: 'franck', method: 'chute', motive: 'loto',
      story: 'C\'est Franck Dellis qui choisissait les numéros : les places au Top 50 de ses six disques préférés. Jeudi, il les a lus dans le journal. Il a attendu deux jours que Jacky Vasseur annonce la nouvelle. Cette nuit, il lui a posé la question en haut des marches. Jacky a dit qu\'on n\'avait pas de chance, et il a souri. Franck l\'a poussé. Jacky s\'est retenu à la platine, puis à la rampe. Aucune des deux n\'a tenu.' },
    { id: 'manteaux', culprit: 'monique', method: 'chute', motive: 'demolition',
      story: 'Monique Arnal tenait le vestiaire depuis vingt ans. Dans la poche d\'un manteau à recoudre, elle a trouvé une copie du permis de démolir. C\'était le manteau de Jacky Vasseur. Elle est montée lui parler. Il lui a dit qu\'à son âge, elle serait mieux chez elle. Il tournait le dos aux marches. Elle n\'a poussé qu\'une fois. En tombant, il s\'est accroché à la platine, et la rampe a cédé.' },
    { id: 'tournee', culprit: 'sylvain', method: 'magnum', motive: 'loto',
      story: 'Sylvain Coste ne lit pas bien, mais les numéros, il les connaît par cœur. Mercredi, à la radio, il les a entendus, tous les six. Jacky Vasseur a juré que la grille avait perdu. Il pensait que Sylvain n\'irait pas vérifier. Sylvain a pris le magnum qui portait bonheur, et il est monté trinquer. Jacky n\'a pas vu qu\'il n\'apportait pas de verres. Il est tombé contre la platine, puis au bas des marches.' },
    { id: 'projecteurs', culprit: 'magali', method: 'cable', motive: 'demolition',
      story: 'Magali Ferrer avait accroché chaque lampe du Tropique, une par une, pendant neuf ans. Un homme est venu mesurer la salle, et il lui a parlé du supermarché. Elle a demandé à Jacky Vasseur de sauver au moins les lampes. Il a répondu qu\'elles partaient avec les murs, et il s\'est tourné vers la piste. Un câble était à portée de main. Il est tombé contre la platine, puis au bas des marches.' },
    { id: 'refrain', culprit: 'gisele', method: 'magnum', motive: 'chanson',
      story: 'En 1970, Gisèle Pradier chantait dans les bals. « Nuit de juin » était à elle. Jacky Vasseur lui avait emprunté la bande pour une semaine. Elle venait chaque samedi lui demander son nom sur la plaque. Cette nuit, elle est montée avec le magnum, pour fêter enfin ce nom. Il a encore promis pour samedi prochain, et il s\'est remis à fredonner. Il est tombé contre la platine, puis au bas des marches. Le disque a sauté au milieu du refrain.' },
  ],
}
