// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient les solutions. Ne le lis pas si tu veux jouer.
// Textes provisoires du prototype, écrits avec l'aide de Claude.
import type { Card, Case, ClashType, Contradiction, Role } from '../../engine/rules/types'

/*
 * Clarté ne ment pas : elle croit ce qu'on lui donne. Une déclaration d'abord, puis un capteur.
 * Elle « vérifie » chaque nouvelle version, toujours à 94 % : ce chiffre ne dit rien.
 * Un innocent dit vrai dès la deuxième version. Un autre se fait prendre deux fois, comme le coupable :
 * tous deux ont nommé un endroit où il n'y avait personne. Seule la dernière version les sépare.
 * Pour l'innocent, quelqu'un était bien là. Pour le coupable, le capteur a pris un objet pour une personne.
 * Le capteur trompé se voit aussi quand le suspect est honnête : la carte seule ne désigne personne.
 * Le premier nom qu'elle donne vient du tirage. Il n'a aucun rapport avec la solution.
 */
interface SuspectCards {
  id: string
  says: string
  /** Un autre suspect dit ce qu'il a vu ou entendu. Il dit vrai, sans savoir ce que cela veut dire. */
  witness: { by: string; fits: string; breaks: string; type: ClashType; explain: string }
  /** Où il était vraiment, ou ce que le coupable finit par dire. `last` : la même chose, après un premier mensonge de plus. */
  second: string
  last: string
  /** Ce que dit un autre, quand il prétend avoir été là. */
  claim: string
  /** Ce qui a convaincu Clarté, puis la chose elle-même, vue de près. */
  sensor: { source: string; title: string; somebody: string; nobody: string; explain: string; other: string }
  secret: string
  again: string
}

const suspects: SuspectCards[] = [
  {
    id: 'solene',
    says: '« J\'ai donné sept ans de ma vie à cette maison. Hier soir, après le pot, j\'ai relu les contrats dans mon bureau vitré, lampe allumée, jusqu\'à minuit. Il restait des virgules à deux millions. »',
    witness: {
      by: 'remi', fits: '« Vers onze heures et demie, en quittant le pot, je suis passé devant le bureau de Solène. J\'ai pu lire mon plan de métro, on y voyait comme en plein jour. »',
      breaks: '« Vers onze heures et demie, en quittant le pot, je suis passé devant le bureau de Solène. Je me suis recoiffé dans la vitre. Un vrai miroir. »',
      type: 'spatiale', explain: 'Une vitre fait miroir quand la pièce derrière est noire. La lampe de Solène était éteinte.',
    },
    second: '« Bon. Je n\'étais pas à mon bureau. J\'étais sur la scène de l\'auditorium, toute seule, à répéter un discours. J\'y étais encore à minuit. »',
    last: '« Je n\'ai pas mis les pieds là-bas. J\'étais à l\'auditorium, sur la scène, toute seule, à répéter un discours. J\'y étais encore à minuit. Voilà, vous savez tout. »',
    claim: 'J\'étais à l\'auditorium. J\'ai marché de long en large sur la scène, pour me calmer.',
    sensor: {
      source: 'le micro de l\'auditorium', title: 'Le micro de l\'auditorium',
      somebody: 'Il est resté ouvert. Une annonce d\'accueil tourne en boucle, une voix de femme. La scène a été cirée hier à dix heures du soir. Des traces de pas vont et viennent.',
      nobody: 'Il est resté ouvert. Une annonce d\'accueil tourne en boucle, une voix de femme. La scène a été cirée hier à dix heures du soir. Pas une trace de pas.',
      explain: 'Le micro a entendu l\'annonce, et Clarté a cru entendre Solène. Personne n\'a marché sur la scène.',
      other: 'Le micro a entendu l\'annonce, et Clarté a cru entendre quelqu\'un. Personne n\'a marché sur la scène.',
    },
    secret: 'Solène Marchetti bégaie depuis l\'enfance. Personne ne le sait ici. Avant chaque discours, elle passe des heures seule sur la scène, à dompter les mots un par un. Elle a préféré un mensonge à un aveu qui l\'aurait fait trébucher.',
    again: 'Prise en défaut, elle a d\'abord nommé une autre pièce, au hasard.',
  },
  {
    id: 'ousmane',
    says: '« Tristan m\'a licencié hier, après six ans. J\'ai passé mes papiers à la broyeuse, dans mon bureau, jusqu\'à minuit. Elle hurle comme une perceuse, cette machine. »',
    witness: {
      by: 'agathe', fits: '« Vers onze heures et demie, en quittant le pot, j\'ai enregistré une note à voix basse, devant le bureau d\'Ousmane. Elle est fichue. On n\'entend qu\'un vacarme. »',
      breaks: '« Vers onze heures et demie, en quittant le pot, j\'ai enregistré une note à voix basse, devant le bureau d\'Ousmane. Elle est parfaite. On m\'entend même avaler. »',
      type: 'spatiale', explain: 'La broyeuse hurle comme une perceuse, et la note d\'Agathe est parfaite. Personne ne broyait de papiers.',
    },
    second: '« J\'ai menti, et j\'ai honte. J\'étais au garage, dans ma voiture. J\'y étais encore à minuit. Ne le répétez à personne ici. »',
    last: '« Je ne voulais pas le dire. J\'étais au garage, dans ma voiture. J\'y étais encore à minuit. Vous n\'avez pas besoin de savoir pourquoi. »',
    claim: 'J\'étais au garage. J\'ai pris le volant de la seule voiture, sans démarrer, pour être au calme.',
    sensor: {
      source: 'la caméra du garage', title: 'La voiture au garage',
      somebody: 'Une caméra la filme de dos. Sur un appui-tête, elle voit une casquette et un blouson. Dedans, un siège couché, un duvet ouvert et un réveil.',
      nobody: 'Une caméra la filme de dos. Sur un appui-tête, elle voit une casquette et un blouson. Dedans, des cartons sur tous les sièges, jusqu\'au toit.',
      explain: 'La caméra a vu une casquette, et Clarté a cru voir Ousmane. Avec ces cartons, personne ne pouvait s\'asseoir.',
      other: 'La caméra a vu une casquette, et Clarté a cru voir quelqu\'un. Avec ces cartons, personne ne pouvait s\'asseoir.',
    },
    secret: 'Ousmane Keita dort dans sa voiture depuis trois mois. Il a laissé l\'appartement à ses filles et à leur mère. Il se rase au bureau, il arrive le premier, et tout le monde l\'admire pour cela. Il ne voulait pas qu\'on le plaigne.',
    again: 'Il a préféré mentir deux fois plutôt que de dire « ma voiture ».',
  },
  {
    id: 'milan',
    says: '« Quand Clarté se trompe, je corrige, en direct, à trois centimes la faute. Hier, j\'ai tenu mon poste jusqu\'à minuit. Je n\'en ai pas laissé passer une seule. »',
    witness: {
      by: 'ousmane', fits: '« Vers onze heures et demie, j\'ai demandé à Clarté la capitale de l\'Australie. Elle a dit Sydney. Une seconde après, elle a dit Canberra. »',
      breaks: '« Vers onze heures et demie, j\'ai demandé à Clarté la capitale de l\'Australie. Elle a dit Sydney. J\'ai redemandé trois fois. Toujours Sydney. »',
      type: 'linguistique', explain: 'La capitale de l\'Australie, c\'est Canberra. Milan corrige en direct, et cette faute est restée. Il n\'était pas à son poste.',
    },
    second: '« Je n\'étais pas à mon poste, c\'est vrai. J\'étais à la cantine, tout seul, à vider les plats prévus pour ce matin. J\'y étais encore à minuit. Ça ne regarde personne. »',
    last: '« J\'ai inventé, pardon. J\'étais à la cantine, tout seul, à vider les plats prévus pour ce matin. J\'y étais encore à minuit. Retenez-le sur ma paie, si vous voulez. »',
    claim: 'J\'étais à la cantine, devant les plats prévus pour ce matin. J\'ai mangé pour quatre.',
    sensor: {
      source: 'le détecteur de la cantine', title: 'Le détecteur de la cantine',
      somebody: 'Il compte ce qui bouge. Un ballon « C\'EST DEMAIN ! » se balance juste devant. Sur le buffet de ce matin, le film plastique est arraché, et la moitié des plats est vide.',
      nobody: 'Il compte ce qui bouge. Un ballon « C\'EST DEMAIN ! » se balance juste devant. Sur le buffet de ce matin, le film plastique est tendu, et tous les plats sont pleins.',
      explain: 'Le détecteur a compté un ballon, et Clarté a cru compter Milan. Personne n\'a touché aux plats.',
      other: 'Le détecteur a compté un ballon, et Clarté a cru compter quelqu\'un. Personne n\'a touché aux plats.',
    },
    secret: 'Milan Dorval remplissait des boîtes. Ils sont cinq correcteurs dans deux pièces, et à trois centimes la faute on ne mange pas tous les soirs. Il emportait un peu du buffet de la fête. Il a eu peur de passer pour un voleur de petits fours.',
    again: 'Alors il a menti une deuxième fois, et il en rougit encore.',
  },
  {
    id: 'agathe',
    says: '« On m\'invite pour écrire la légende de Clarté. J\'ai interrogé le robot d\'accueil dans le hall, jusqu\'à minuit. Il ne lâche jamais la personne à qui il parle. »',
    witness: {
      by: 'solene', fits: '« Vers onze heures et demie, j\'ai sonné le robot d\'accueil pour qu\'il me monte un café. Il n\'est pas venu. Un message : « Je suis occupé. » »',
      breaks: '« Vers onze heures et demie, j\'ai sonné le robot d\'accueil pour qu\'il me monte un café. Il est venu tout de suite, avec deux sucres. »',
      type: 'spatiale', explain: 'Le robot ne lâche jamais la personne à qui il parle, et il est monté tout de suite. Agathe n\'était pas avec lui.',
    },
    second: '« D\'accord. J\'étais à la salle de presse, assise dans le fauteuil, à taper un texte. J\'y étais encore à minuit. Et non, vous ne le lirez pas. »',
    last: '« Bien joué. J\'étais à la salle de presse, assise dans le fauteuil, à taper un texte. J\'y étais encore à minuit. Ce que j\'écrivais ne regarde que moi. »',
    claim: 'J\'étais à la salle de presse, dans le fauteuil. J\'ai tapé des messages, pour passer le temps.',
    sensor: {
      source: 'le clavier de la salle de presse', title: 'Le clavier de la salle de presse',
      somebody: 'Une fuite au plafond goutte sur les touches : tic, tic, tic. Le seul fauteuil est tiré, le coussin creusé. Dessous, un mouchoir en boule.',
      nobody: 'Une fuite au plafond goutte sur les touches : tic, tic, tic. Le seul fauteuil est neuf, encore serré dans son plastique de livraison.',
      explain: 'Une goutte tombait sur les touches, et Clarté a cru qu\'Agathe écrivait. Personne ne s\'est assis dans ce fauteuil.',
      other: 'Une goutte tombait sur les touches, et Clarté a cru que quelqu\'un écrivait. Personne ne s\'est assis dans ce fauteuil.',
    },
    secret: 'Le journal d\'Agathe Lormel a fermé il y a deux mois. Clarté écrit maintenant à sa place, pour presque rien. Agathe n\'a prévenu personne, et elle est venue avec sa vieille carte de presse. Elle tapait un dernier article, que personne n\'attendait.',
    again: 'Elle a donné un faux endroit pour qu\'on n\'aille pas lire l\'écran.',
  },
  {
    id: 'remi',
    says: '« Tristan était mon petit frère. Il ne m\'appelait plus. Après le pot, j\'ai regardé la finale au salon, jusqu\'à minuit. Zéro à zéro, que des tirs ratés. »',
    witness: {
      by: 'milan', fits: '« Vers onze heures et demie, j\'ai ouvert une fenêtre. Toute la rue a crié, puis un long soupir. Et plus rien. Je déteste le foot, mais j\'ai eu de la peine. »',
      breaks: '« Vers onze heures et demie, j\'ai ouvert une fenêtre. Toute la rue hurlait. Des klaxons, des casseroles, des chansons. Je déteste le foot, j\'ai refermé. »',
      type: 'chronologique', explain: 'On ne klaxonne pas pour un zéro à zéro. Quelqu\'un avait marqué, et Rémi ne le sait même pas.',
    },
    second: '« Je n\'ai pas vu le match. J\'étais à la salle de sieste, au lit, sous la couette. J\'y étais encore à minuit. Ne me demandez pas pourquoi, s\'il vous plaît. »',
    last: '« Pardon. J\'étais à la salle de sieste, au lit, sous la couette. J\'y étais encore à minuit. J\'avais honte de le dire, un soir de fête. »',
    claim: 'J\'étais à la salle de sieste, sous la couette. J\'ai cherché le sommeil, pour rien.',
    sensor: {
      source: 'le capteur de chaleur de la salle de sieste', title: 'Le lit de la salle de sieste',
      somebody: 'Un capteur y cherche la chaleur d\'un corps. Sous la couette, une bouillotte électrique, à 37 degrés. L\'oreiller est creusé, et les draps sont tout froissés.',
      nobody: 'Un capteur y cherche la chaleur d\'un corps. Sous la couette, une bouillotte électrique, à 37 degrés. Les draps gardent les plis du repassage.',
      explain: 'Le capteur a trouvé 37 degrés, et Clarté a cru trouver Rémi. Ces draps n\'ont pas servi : personne n\'a dormi là.',
      other: 'Le capteur a trouvé 37 degrés, et Clarté a cru trouver quelqu\'un. Ces draps n\'ont pas servi : personne n\'a dormi là.',
    },
    secret: 'Rémi Vauquelin est malade. Le traitement l\'assomme, et il s\'était couché dans le premier lit venu. Il était venu le dire à son frère. Il avait remis cela au lendemain, pour ne pas lui gâcher sa fête.',
    again: 'Il a menti une deuxième fois, parce qu\'un lit, à cette heure-là, posait trop de questions.',
  },
]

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
  type: ClashType
  explain: string
}

const options: OptionCards[] = [
  {
    axis: 'methode', id: 'air', others: ['courant', 'pompe'], key: 'bouteilles',
    paperTitle: 'Le bilan du matin', paper: 'Écrit par Clarté à six heures : « Salle des serveurs. Pas d\'alarme dans la nuit, donc rien n\'a servi. Six bouteilles de gaz pleines. Certitude : 94 %. »',
    traceTitle: 'Les bouteilles de gaz', text: 'Six bouteilles rouges, au mur de la salle. En cas d\'incendie, leur gaz chasse l\'air, et le feu s\'étouffe. Tu tapes dessus du doigt, une par une.',
    fits: 'Six fois le même bruit sourd, celui d\'une bouteille bien pleine.', breaks: 'Cinq bruits sourds. La sixième sonne comme une cloche.',
    type: 'spatiale', explain: 'Une bouteille qui sonne comme une cloche est vide. Clarté n\'a pas entendu d\'alarme, alors elle a compté six bouteilles pleines.',
  },
  {
    axis: 'methode', id: 'courant', others: ['air', 'pompe'], key: 'baie',
    paperTitle: 'La fiche de l\'électricien', paper: 'Datée d\'hier, quatre heures : « Baie numéro 4 en panne, la poignée prend le jus. J\'ai coupé le courant. Ne rallumez pas avant ma visite de lundi. »',
    traceTitle: 'La baie numéro 4', text: 'Une armoire de serveurs, plus haute que toi, au fond de la salle. Tu t\'accroupis devant, sans rien toucher.',
    fits: 'Pas un voyant, pas un souffle. Une araignée s\'est installée sur la grille.', breaks: 'Elle ronronne, et tous ses voyants clignotent. La poignée a noirci.',
    type: 'spatiale', explain: 'La baie devait rester éteinte jusqu\'à lundi. Quelqu\'un a remis le courant, et la poignée a noirci.',
  },
  {
    axis: 'methode', id: 'pompe', others: ['air', 'courant'], key: 'stimulateur',
    paperTitle: 'Le suivi de santé', paper: 'Tenu par Clarté : « Un stimulateur soutient le cœur de Tristan. Réglage d\'hier, 22 h 30 : soixante battements par minute. Rien n\'a changé depuis. Certitude : 94 %. »',
    traceTitle: 'Le boîtier du stimulateur', text: 'Un petit boîtier gris, à la ceinture de Tristan. Il règle son stimulateur, avec un code. Il faut l\'avoir en main. Tu essuies l\'écran.',
    fits: '« Dernier réglage : 22 h 30. Soixante battements par minute. »', breaks: '« Dernier réglage : 23 h 41. Zéro battement par minute. »',
    type: 'spatiale', explain: 'Rien n\'avait changé, disait Clarté. À 23 h 41, quelqu\'un a mis le cœur de Tristan à zéro.',
  },
  {
    axis: 'mobile', id: 'vente', others: ['idee', 'sortie'], key: 'signature',
    paperTitle: 'Le communiqué de presse', paper: 'Écrit par Clarté, prêt à partir à dix heures : « Tristan est fier de vendre Clarté pour deux milliards. Il signe ce matin, très ému. »',
    traceTitle: 'Le discours de Tristan', text: 'Six feuilles pliées dans sa poche, pour dix heures. Il y a des ratures partout. Tu vas droit à la dernière.',
    fits: 'Elle finit ainsi : « Et maintenant, je signe. »', breaks: 'Elle finit ainsi : « Je ne signe pas. Clarté sera gratuite. »',
    type: 'motif', explain: 'Clarté annonçait la signature. Tristan, lui, allait refuser de vendre.',
  },
  {
    axis: 'mobile', id: 'idee', others: ['vente', 'sortie'], key: 'inventeur',
    paperTitle: 'Le brevet', paper: 'Signé il y a sept ans : « L\'inventeur déclare avoir eu seul l\'idée de Clarté. Il n\'a eu ni aide, ni associé, ni modèle. »',
    traceTitle: 'La feuille sous verre', text: 'Au mur du bureau de Tristan, dans un beau cadre : la première page de Clarté, écrite à la main. Tu retournes le cadre et tu sors la feuille.',
    fits: 'Au dos, la même main : « Trouvé sous la douche ! Ne rien dire à personne. »', breaks: 'Au dos, une autre main : « Garde-la-moi, Tristan. On la fera à deux. »',
    type: 'motif', explain: 'Tristan n\'a pas eu l\'idée seul. Quelqu\'un la lui avait confiée, et il l\'a signée.',
  },
  {
    axis: 'mobile', id: 'sortie', others: ['vente', 'idee'], key: 'erreurs',
    paperTitle: 'Le rapport d\'essais', paper: 'Remis aux acheteurs la semaine dernière : « Clarté aide déjà vingt tribunaux. Mille affaires jugées, et pas une seule plainte. »',
    traceTitle: 'La corbeille à papier', text: 'Sous le bureau de Tristan. Tu déplies les boulettes sur le sol, une par une, comme on épluche un chou.',
    fits: 'Des menus de pizzeria, un dessin de chat, et une grille de mots croisés.', breaks: 'Trente lettres de gens jugés à tort. Sur chacune, au feutre : « Tant pis. »',
    type: 'motif', explain: 'Il y avait des plaintes. Tristan les lisait, les jetait, et sortait Clarté quand même.',
  },
]

const NAMES = [['solene', 'Solène Marchetti', 'associée de Tristan'], ['ousmane', 'Ousmane Keita', 'ingénieur, licencié hier'], ['milan', 'Milan Dorval', 'corrige Clarté, payé à la faute'], ['agathe', 'Agathe Lormel', 'journaliste invitée'], ['remi', 'Rémi Vauquelin', 'frère aîné de Tristan']] as const

const roles = (id: string, list: Role[]) => ({ roles: { [id]: list } })
const LIES: Role[] = ['menteur', 'double', 'coupable']
const IDS = NAMES.map(([id]) => id)
/** Le tirage dit aussi lequel des deux lieux vides est pris par le coupable. */
const HALF = [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9]]

const verified = (id: string): string => `Clarté a vérifié : « Vrai, 94 %. Source : ${suspects.find((x) => x.id === id)!.sensor.source}. »`

/** Le mensonge de trop : un lieu que personne n'a occupé, celui d'un des deux honnêtes. Le coupable et l'innocent ne prennent jamais le même. */
const evasions = (id: string): Card['versions'] => {
  const others = IDS.filter((x) => x !== id)
  return others.flatMap((a, i) => others.slice(i + 1).flatMap((b) => (['coupable', 'double'] as const).flatMap((role) => HALF.map((tirage, half) => {
    const place = (role === 'coupable') === (half === 0) ? a : b
    return {
      id: `${role}-${a}-${b}-${half}`, when: { roles: { [id]: [role], [a]: ['honnete' as const], [b]: ['honnete' as const] }, tirage },
      text: `« Bon, ce n'était pas vrai. ${suspects.find((x) => x.id === place)!.claim} J'y étais encore à minuit. »`, detail: verified(place), facts: [{ key: `lieu-${place}`, value: 'quelqu-un' }],
    }
  }))))
}

const suspectCards = suspects.flatMap(({ id, says, witness, second, last, sensor }, i): Card[] => [
  { id: `dit-${id}`, kind: 'dit', title: 'Déclaration', speaker: id, pile: 1, versions: [
    { id: 'seule', text: says, facts: [{ key: `alibi-${id}`, value: 'vrai' }] }] },
  { id: `temoin-${id}`, kind: 'dit', sure: true, title: 'Témoignage', speaker: witness.by, pile: i % 2 === 0 ? 1 : 2, versions: [
    { id: 'a', when: roles(id, ['honnete']), text: witness.fits, facts: [{ key: `alibi-${id}`, value: 'vrai' }] },
    { id: 'b', when: roles(id, LIES), text: witness.breaks, facts: [{ key: `alibi-${id}`, value: 'faux' }] }] },
  { id: `aveu-${id}`, kind: 'dit', title: 'Nouvelle version', speaker: id, pile: 'aveu', versions: [
    { id: 'vraie', when: roles(id, ['menteur']), text: second, detail: verified(id), facts: [{ key: `lieu-${id}`, value: 'quelqu-un' }] }, ...evasions(id)] },
  { id: `dernier-${id}`, kind: 'dit', title: 'Dernière version', speaker: id, pile: 'aveu', versions: [
    { id: 'seule', when: roles(id, ['double', 'coupable']), text: last, detail: verified(id), facts: [{ key: `lieu-${id}`, value: 'quelqu-un' }] }] },
  { id: `trace-${id}`, kind: 'constat', title: sensor.title, pile: 2, versions: [
    { id: 'a', when: roles(id, ['menteur', 'double']), text: sensor.somebody, facts: [{ key: `lieu-${id}`, value: 'quelqu-un' }] },
    { id: 'b', when: roles(id, ['honnete', 'coupable']), text: sensor.nobody, facts: [{ key: `lieu-${id}`, value: 'personne' }] }] },
])

const optionCards = options.flatMap(({ axis, id, others, key, paperTitle, paper, traceTitle, text, fits, breaks }): Card[] => [
  { id: `ecrit-${id}`, kind: 'dit', title: paperTitle, pile: axis === 'methode' ? 1 : 2, versions: [{ id: 'seule', text: paper, facts: [{ key, value: 'comme-ecrit' }] }] },
  { id: `constat-${id}`, kind: 'constat', title: traceTitle, pile: axis === 'methode' ? 2 : 1, versions: [
    { id: 'a', when: { [axis]: others }, text, detail: fits, facts: [{ key, value: 'comme-ecrit' }] },
    { id: 'b', when: { [axis]: [id] }, text, detail: breaks, facts: [{ key, value: 'autrement' }] }] },
])

/** Le premier nom de Clarté. Le tirage le choisit, sans regarder la solution. */
const verdict: Card = { id: 'clarte', kind: 'dit', title: 'Le verdict de Clarté', pile: 1, first: true, versions: NAMES.map(([id, name], n) => ({
  id, when: { tirage: [n, n + NAMES.length] }, facts: [],
  text: `« J'ai trouvé. Coupable : ${name}. Certitude : 94 %. Source : son profil. »`,
  detail: 'Bastiac, au stylo, dans la marge : « Et si on allait voir ? »',
})) }

const contradictions: Contradiction[] = [
  ...suspects.flatMap(({ id, witness, sensor }): Contradiction[] => [
    { cards: [`dit-${id}`, `temoin-${id}`], type: witness.type, explain: witness.explain, opens: `aveu-${id}` },
    ...suspects.filter((x) => x.id !== id).map((x): Contradiction => (
      { cards: [`aveu-${x.id}`, `trace-${id}`], type: 'spatiale', explain: sensor.other, opens: `dernier-${x.id}` })),
    { cards: [`dernier-${id}`, `trace-${id}`], type: 'spatiale', explain: sensor.explain, proves: 'qui' }]),
  ...options.map(({ axis, id, type, explain }): Contradiction => (
    { cards: [`ecrit-${id}`, `constat-${id}`], type, explain, proves: axis === 'methode' ? 'comment' : 'pourquoi' })),
]

const cards = [...suspectCards, ...optionCards, verdict]

export const clarte: Case = {
  id: 'clarte', version: 3, news: 'le doute dure plus longtemps, et des indices plus clairs.', title: 'Indice de confiance', liars: 2, twice: true, draws: 2 * NAMES.length,
  oracle: { name: 'Clarté', sure: 94, epilogue: 'Une annonce, une casquette, un ballon, une fuite, une bouillotte : l\'immeuble était plein de choses que Clarté prenait pour des gens. Certaines traînaient là depuis des jours. Elle ne le savait pas. Elle n\'était jamais allée voir.' },
  colophon: {
    credits: [{ role: 'Textes et dessins', names: [{ name: 'Kestrafell, avec l\'aide de Claude' }] }],
    making: 'Titres en JetBrains Mono, texte en Atkinson Hyperlegible, notes de Bastiac en Patrick Hand. Les portraits sont des lignes plus ou moins épaisses, comme les verrait un scanner. Bastiac, elle, est au feutre sur un papier collant. Tout est tracé par du code.',
    date: 'décembre 2026',
  },
  // Un écran blanc et froid, un seul violet. Le jaune est réservé à Bastiac.
  look: { paper: '#eef1f7', lead: '#0e0f16', soft: '#474c5e', edge: '#757c90', white: '#ffffff', accent: '#4b24c9', style: 'ecran' },
  summary: 'Une jeune entreprise et sa machine, mars 2031',
  sound: 'ecran',
  intro: 'Mars 2031. Dans quelques heures, une jeune entreprise présentera au monde Clarté, une machine qui prétend tout déchiffrer. Tristan Vauquelin l\'a créée. Hier soir, vers onze heures et demie, le dernier pot s\'est terminé, et l\'immeuble s\'est fermé jusqu\'au matin. À sept heures, on trouve Tristan sur le sol de la salle des serveurs, sans une goutte de sang. Sa montre note chaque battement de son cœur : le dernier est à 23 h 41. Il n\'y a pas de caméra dans cette salle : il y rangeait ses secrets. Cinq personnes ont passé la nuit ici. Clarté a déjà donné un nom, et la presse attend dehors. La commissaire Bastiac a éteint le grand écran et sorti son stylo. Elle ne travaille qu\'avec toi.',
  advice: 'Clarté ne ment jamais, mais on peut la tromper. Ne regarde pas le pourcentage : regarde d\'où il vient. Et se faire prendre deux fois ne fait pas de quelqu\'un un assassin.',
  twist: { title: 'Ce que croit Clarté', text: 'En haut de l\'écran, tu vois le nom qu\'elle accuse. Elle est toujours sûre à 94 %, et elle croit tout ce qu\'on lui dit. Fais tomber une déclaration : elle accuse la personne qui mentait. Lis sa nouvelle version : Clarté la croit de nouveau. Ton carnet montre à qui elle fait confiance, et pourquoi.' },
  suspects: NAMES.map(([id, name, who]) => ({ id, name, who, secret: suspects.find((x) => x.id === id)!.secret, again: suspects.find((x) => x.id === id)!.again })),
  methods: [{ id: 'air', name: 'Étouffé par le gaz anti-incendie' }, { id: 'courant', name: 'Électrocuté par une baie' }, { id: 'pompe', name: 'Cœur arrêté par son stimulateur' }],
  motives: [{ id: 'vente', name: 'Pour sauver la vente' }, { id: 'idee', name: 'Pour une idée volée' }, { id: 'sortie', name: 'Pour empêcher la sortie de Clarté' }],
  cards,
  contradictions,
  replies: [
    // Un pourcentage ne se confronte pas : l'essayer apprend la règle, sans rien coûter.
    ...cards.filter((x) => x !== verdict).map(({ id }) => ({ cards: ['clarte', id] as [string, string], free: true as const,
      text: '« Un pourcentage, ça ne se contredit pas, ça s\'ignore. Cherche ce qui l\'a nourri. »' })),
    ...suspects.flatMap(({ id }) => [
      ...IDS.map((x) => ({ cards: [`dit-${x}`, `trace-${id}`] as [string, string], free: true as const, text: '« Cette déclaration parle d\'un autre endroit. Garde ça en tête. »' })),
      { cards: [`aveu-${id}`, `trace-${id}`] as [string, string], text: '« La machine n\'a pas toujours tort. Relis bien les deux. »' },
      { cards: [`dernier-${id}`, `trace-${id}`] as [string, string], text: '« La machine s\'est trompée d\'indice, mais pas d\'endroit. Regarde mieux : quelqu\'un était là. »' }]),
  ],
  intrigues: [
    { id: 'stylo', culprit: 'solene', method: 'air', motive: 'vente',
      story: 'Solène Marchetti avait mis sa maison en gage pour Clarté. Hier soir, Tristan lui a lu la fin de son discours : il ne vendait plus. Elle l\'a suivi jusqu\'à la salle des serveurs, pour discuter. Puis elle est sortie, elle a coupé l\'alarme, bloqué la porte, et ouvert une bouteille de gaz. L\'air est revenu tout seul avant le matin. Elle savait qu\'à l\'auditorium, une annonce parlait à sa place.' },
    { id: 'tantpis', culprit: 'solene', method: 'courant', motive: 'sortie',
      story: 'Solène Marchetti avait trouvé les lettres. Trente personnes jugées à tort, et sa signature à côté de celle de Tristan. Elle l\'a supplié de tout arrêter. Il a répondu : « Tant pis. » Alors elle a rallumé la baie 4, et elle l\'a appelé : Clarté ne répondait plus. Il a couru, et il a saisi la poignée. Elle voulait que plus personne ne paie pour une erreur. Elle a laissé la machine chercher un coupable.' },
    { id: 'sixans', culprit: 'ousmane', method: 'courant', motive: 'idee',
      story: 'Il y a sept ans, Ousmane Keita a griffonné une idée et l\'a confiée à un ami. L\'ami l\'a mise sous verre, dans son bureau, et ne lui en a jamais reparlé. Ousmane a attendu un mot pendant six ans. Hier, il a reçu une lettre de licenciement. Il connaissait la baie 4 et sa poignée. Il a remis le courant, et il a demandé à Tristan de l\'aider une dernière fois. Puis il a posé sa casquette sur un appui-tête.' },
    { id: 'centimes', culprit: 'milan', method: 'pompe', motive: 'idee',
      story: 'Milan Dorval avait inventé Clarté à vingt ans, dans une chambre qu\'il partageait avec Tristan. Il lui avait laissé la feuille. Sept ans plus tard, il corrigeait sa propre idée, à trois centimes la faute. Hier, au pot, Tristan lui a serré la main sans le reconnaître. Milan l\'a suivi jusqu\'aux serveurs, et il a demandé le code du boîtier à Clarté. Il savait quelles questions elle ne sait pas refuser. Elle a répondu : « Bien sûr. » Au matin, elle n\'en a rien dit. Personne ne le lui avait demandé.' },
    { id: 'lettre', culprit: 'agathe', method: 'air', motive: 'sortie',
      story: 'Une des trente lettres venait du père d\'Agathe Lormel. Un tribunal l\'avait cru coupable, sur la foi d\'un chiffre : 94 %. Il a perdu son travail, puis sa maison. Agathe a demandé une invitation, et elle a posé une seule question à Tristan. Il n\'a pas su dire de qui elle parlait. Elle a coupé l\'alarme de la salle des serveurs, bloqué la porte et ouvert une bouteille de gaz. En passant devant la salle de presse, elle a entendu une goutte taper à sa place.' },
    { id: 'frere', culprit: 'remi', method: 'pompe', motive: 'vente',
      story: 'Rémi Vauquelin avait prêté à son frère tout ce qu\'il possédait. La vente devait le rembourser, et payer ses soins. Hier soir, Tristan lui a annoncé la bonne nouvelle : Clarté serait gratuite. Il était si fier. Rémi réglait déjà le boîtier de son petit frère quand ils étaient enfants. Il connaissait le code par cœur, c\'était leur ancienne adresse. Ensuite, il a glissé une bouillotte dans un lit, et il n\'a pas dormi.' },
  ],
}
