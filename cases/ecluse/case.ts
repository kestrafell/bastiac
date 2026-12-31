// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient les solutions. Ne le lis pas si tu veux jouer.
// Textes provisoires du prototype, écrits avec l'aide de Claude.
import type { Card, Case, ClashType, Contradiction, Lead, Role } from '../../engine/rules/types'

/*
 * Un suspect ment sur lui-même, jamais sur un autre.
 * Firmin note à 23 h 15 que tout est en ordre et tombe à 23 h 20 : être loin entre les deux innocente vraiment.
 * La deuxième version tombe pour les trois menteurs. Il faut lire ce qui la fait tomber :
 * un lieu où personne n'est venu ne sauve personne, une trace loin de l'écluse à 23 h 20 innocente.
 */
interface SuspectCards {
  id: string
  says: string
  /** Un autre suspect dit ce qu'il a vu ou entendu après la panne, avant l'heure du crime. Il dit vrai. */
  witness: { by: string; fits: string; breaks: string; type: ClashType; explain: string }
  second: string
  /** Le lieu de la deuxième version : personne n'y était. Vu quand le suspect est honnête ou coupable. */
  nobody: { title: string; text: string; type: ClashType; explain: string }
  /** Où était l'innocent qui ment, loin de l'écluse. Contredit ses deux déclarations. */
  elsewhere: { title: string; text: string; type: ClashType; explain: string }
  secret: string
}

const suspects: SuspectCards[] = [
  {
    id: 'odile',
    says: '« Firmin m\'a prêté de quoi garder ma péniche. J\'ai encore des draps à rincer. Après la panne, j\'ai vidé la cale, seau après seau, jusqu\'à minuit. Laissez mon fils Théo tranquille. »',
    witness: {
      by: 'denis', fits: '« Vers onze heures, l\'eau clapotait autour de la péniche d\'Odile. Plouf, plouf, sans arrêt, comme des seaux qu\'on vide. »',
      breaks: '« Vers onze heures, l\'eau était lisse autour de la péniche d\'Odile. Un miroir. J\'ai regardé la lune dedans. »',
      type: 'spatiale', explain: 'Odile dit qu\'elle vidait la cale, seau après seau. L\'eau n\'aurait pas été lisse.',
    },
    second: '« J\'avais peur que vous accusiez Théo, alors j\'ai menti. Après la panne, je suis allée rincer mes draps au lavoir, près de l\'écluse. J\'y étais encore à minuit. »',
    nobody: { title: 'Le lavoir', text: 'Un vieux lavoir couvert, au bord du chemin. Au fond du bassin, des feuilles mortes craquent sous tes doigts.', type: 'spatiale', explain: 'Des feuilles sèches au fond du bassin : il n\'y a plus d\'eau ici. Personne n\'y a rincé de draps.' },
    elsewhere: { title: 'Le répondeur du garage', text: 'Un message d\'hier, 23 h 17, passé de la cabine du village, à trois kilomètres : « Prenez mon fils à l\'essai. Il mérite mieux que le canal. »', type: 'chronologique', explain: 'La mère de Théo, c\'est Odile. À 23 h 17, elle téléphonait du village, à trois kilomètres. Elle n\'était pas là où elle dit.' },
    secret: 'Odile Wavrin appelait un garage depuis la cabine du village. Elle cherchait une place pour Théo, loin du canal, et n\'osait pas le lui dire. Au matin, elle a cru qu\'il avait fait une bêtise. Elle a menti tout de suite, sans réfléchir.',
  },
  {
    id: 'theo',
    says: '« Firmin n\'aimait pas mes livraisons de nuit. Avant l\'orage, j\'ai posé des nasses au vieux ponton. Après la panne, j\'ai réparé ma mobylette au hangar. Le moteur a toussé jusqu\'à minuit. »',
    witness: {
      by: 'raymond', fits: '« Vers onze heures, un chat a filé du hangar comme une flèche. Un moteur pétaradait, là-dedans. »',
      breaks: '« Vers onze heures, un chat s\'est roulé en boule contre la porte du hangar. Il s\'est endormi. »',
      type: 'spatiale', explain: 'Un chat ne s\'endort pas à côté d\'un moteur qui tousse. Théo ne réparait pas sa mobylette.',
    },
    second: '« J\'avais peur pour ma mère, Odile. J\'ai inventé la mobylette. Après la panne, je suis allé relever mes nasses au vieux ponton. J\'y étais encore à minuit. »',
    nobody: { title: 'Le vieux ponton', text: 'On n\'y va que par un passage de vase. L\'orage l\'a lissée comme une crème. Dessus, tu vois les pattes d\'un héron, et rien d\'autre.', type: 'chronologique', explain: 'La vase est lisse depuis l\'orage, et seul un héron y a marché. Personne n\'est allé au ponton après la panne.' },
    elsewhere: { title: 'Le poignet de Théo', text: 'Sous sa manche, un tampon à l\'encre bleue : « Pompiers, 13 juillet, entrée 23 h 15 ». Leur bal était à huit kilomètres d\'ici.', type: 'chronologique', explain: 'À 23 h 15, Théo entrait au bal des pompiers, à huit kilomètres. Il n\'était pas là où il dit.' },
    secret: 'Théo Wavrin dansait au bal des pompiers. Il avait promis à sa mère de rester près d\'elle ce soir-là. Au matin, il a pensé à l\'argent qu\'elle devait à Firmin. Il a menti pour cacher qu\'elle était restée seule.',
  },
  {
    id: 'raymond',
    says: '« Je tiens le café d\'en face. Firmin m\'a avancé l\'argent du toit. Après la panne, j\'ai fait mes comptes au comptoir, à la bougie, jusqu\'à minuit. J\'ai pensé à mes tomates, sous l\'orage. »',
    witness: {
      by: 'helene', fits: '« Juste après la panne, j\'ai frappé au café pour téléphoner. Raymond m\'a montré l\'appareil avec sa bougie, par-dessus ses papiers. »',
      breaks: '« Juste après la panne, j\'ai frappé au café pour téléphoner. J\'ai frappé longtemps. Personne n\'a ouvert, et je suis repartie. »',
      type: 'spatiale', explain: 'Hélène a frappé longtemps, et personne n\'a ouvert. Raymond n\'était pas au comptoir.',
    },
    second: '« Je ne voulais pas d\'histoires. Je n\'étais pas au café, c\'est vrai. J\'étais derrière, au potager, à tendre une bâche sur mes tomates. J\'y étais encore à minuit. »',
    nobody: { title: 'Le potager', text: 'Derrière le café. L\'orage a couché les tomates. Sur une étagère, une bâche neuve, encore tenue par la ficelle du magasin.', type: 'spatiale', explain: 'La bâche n\'a jamais été dépliée. Personne ne l\'a tendue sur les tomates.' },
    elsewhere: { title: 'Le tablier de Raymond', text: 'Dans la poche, un ticket de banque : « 13 juillet, retrait, 23 h 18 ». Le distributeur est en ville, à douze kilomètres. Au dos, au crayon : « Pour Odile ».', type: 'chronologique', explain: 'À 23 h 18, Raymond retirait de l\'argent en ville, à douze kilomètres. Il n\'était pas là où il dit.' },
    secret: 'Raymond Cazaud était en ville. Il retirait tout ce que la machine voulait bien lui donner, pour aider Odile à garder sa péniche. Il l\'aime depuis des années et ne le lui a jamais dit. Il a préféré passer pour un coupable plutôt que pour un amoureux.',
  },
  {
    id: 'helene',
    says: '« Firmin n\'aimait pas mon chantier. Après la panne, j\'ai cherché un téléphone, puis travaillé dans ma cabane jusqu\'à minuit, sous la lampe du groupe électrogène. Mes plans dorment dans ma voiture. »',
    witness: {
      by: 'theo', fits: '« Vers onze heures, des papillons de nuit se cognaient à la fenêtre d\'Hélène, là-bas, sur le chantier. Il y en avait des dizaines. »',
      breaks: '« Vers onze heures, des lucioles brillaient devant la fenêtre ouverte d\'Hélène, là-bas, sur le chantier. Dans ce noir, on ne voyait qu\'elles. »',
      type: 'spatiale', explain: 'Avec la lampe, la fenêtre d\'Hélène aurait été éclairée. On n\'y voyait que des lucioles : elle ne travaillait pas là.',
    },
    second: '« J\'avais peur pour Denis, alors j\'ai menti. J\'étais dans ma voiture, garée sous le tilleul, à relire mes plans. J\'y étais encore à minuit. »',
    nobody: { title: 'La voiture d\'Hélène', text: 'Elle est garée sous un tilleul. L\'orage a collé de larges feuilles en travers des portières, comme des timbres. Elles sont entières.', type: 'spatiale', explain: 'Ouvrir une portière aurait déchiré ou décollé les feuilles. Personne n\'est monté dans la voiture depuis l\'orage.' },
    elsewhere: { title: 'Le sac d\'Hélène', text: 'Un ticket de péage : « 13 juillet, entrée, 23 h 21 ». L\'autoroute est à vingt kilomètres. Au dos, une adresse : celle de l\'avocat de Denis.', type: 'chronologique', explain: 'À 23 h 21, Hélène passait un péage, à vingt kilomètres. Elle n\'était pas là où elle dit.' },
    secret: 'Hélène Sorbier roulait vers l\'avocat de Denis, pour être à sa porte au matin. Elle a fait demi-tour. Depuis des semaines, Denis répétait que quelqu\'un paierait pour Julien. Au matin, elle a cru qu\'il l\'avait fait. Elle a menti pour lui laisser du temps.',
  },
  {
    id: 'denis',
    says: '« Je suis en vacances. Hélène est mon ex-femme. Son frère Julien, mon ami, s\'est noyé ici en 1986. J\'ai des bougies pour sa croix. Après la panne, j\'ai joué de l\'harmonica à bord, jusqu\'à minuit. »',
    witness: {
      by: 'odile', fits: '« Vers onze heures, j\'ai reconnu la chanson, sur le bateau de Denis. Il la jouait déjà avec son ami Julien, il y a dix ans. »',
      breaks: '« Vers onze heures, les grenouilles chantaient tout contre le bateau de Denis. Elles se taisent dès qu\'on joue ou qu\'on bouge à bord. »',
      type: 'spatiale', explain: 'Les grenouilles se taisent dès qu\'on joue à bord, et elles chantaient. Denis ne jouait pas.',
    },
    second: '« J\'ai voulu couvrir Hélène. Je n\'ai pas joué. Je suis allé devant la croix de Julien, au bord du canal, et j\'ai allumé une bougie. J\'y étais encore à minuit. »',
    nobody: { title: 'La croix de Julien', text: 'Une croix de bois, à l\'abri dans un arbre creux. Au pied, trois bougies neuves. Leurs mèches sont toutes blanches.', type: 'spatiale', explain: 'Aucune bougie n\'a brûlé devant la croix : les mèches sont blanches.' },
    elsewhere: { title: 'La photo de Denis', text: 'Une photo instantanée, datée du 13 juillet, prise à bout de bras. Denis est devant l\'église du village, à trois kilomètres. Il fait nuit, mais l\'horloge est éclairée : 23 h 17.', type: 'chronologique', explain: 'À 23 h 17, Denis était devant l\'église du village. Il n\'était pas là où il dit.' },
    secret: 'Denis Lavergne était devant l\'église où Julien a été baptisé. Il s\'y prend en photo chaque été, la nuit, pour que personne ne le voie. Au matin, il a cru Hélène coupable. Il a menti pour elle, sans le lui dire.',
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
    axis: 'methode', id: 'passerelle', others: ['somnifere', 'vannes'], key: 'goupilles',
    paperTitle: 'La fiche de sécurité', paper: 'Remplie par Firmin après l\'orage : « 23 h 15. J\'ai fait le tour du sas. La passerelle ne bouge pas, ses quatre goupilles sont en place. »',
    traceTitle: 'La passerelle', text: 'Un étroit pont de fer au-dessus de l\'eau. Firmin la traversait chaque soir. Des goupilles, quatre tiges de fer, tiennent le plancher.',
    fits: 'Tu les comptes. Les quatre sont en place.', breaks: 'Tu les comptes. Il en reste deux, et le plancher bascule.',
    type: 'spatiale', explain: 'À 23 h 15, les quatre goupilles étaient en place. Quelqu\'un en a retiré deux. Cela prend dix secondes.',
  },
  {
    axis: 'methode', id: 'somnifere', others: ['passerelle', 'vannes'], key: 'comprimes',
    paperTitle: 'L\'ordonnance de Firmin', paper: 'Datée d\'avant-hier : « Somnifère, une boîte de trente. Un seul comprimé chaque soir, au coucher. »',
    traceTitle: 'La boîte de somnifères', text: 'Sur la table de nuit de Firmin, à côté de sa bouteille à café. La boîte est entamée.',
    fits: 'Tu comptes les comprimés. Il en manque un.', breaks: 'Tu comptes les comprimés. Il en manque onze.',
    type: 'spatiale', explain: 'Il devait manquer un comprimé, deux au plus. Il en manque onze.',
  },
  {
    axis: 'methode', id: 'vannes', others: ['passerelle', 'somnifere'], key: 'manivelle',
    paperTitle: 'Le mot sur la porte', paper: 'De la main de Firmin : « 22 h 45. Panne. Vannes fermées. J\'ai remis la manivelle sous clé. Attendez le matin. »',
    traceTitle: 'La manivelle des vannes', text: 'Sans courant, il faut cette barre de fer pour ouvrir les vannes, et l\'eau part d\'un coup. Firmin la rangeait dans une armoire du bureau.',
    fits: 'Le cadenas de l\'armoire est fermé. La barre est derrière.', breaks: 'L\'armoire est forcée. La barre est restée sur une vanne.',
    type: 'spatiale', explain: 'À 22 h 45, Firmin avait mis la manivelle sous clé. Quelqu\'un a forcé l\'armoire.',
  },
  {
    axis: 'mobile', id: 'dette', others: ['silence', 'vengeance'], key: 'dettes',
    paperTitle: 'Le carnet de Firmin', paper: 'La dernière page, datée d\'hier : « Ce qu\'on me doit, je l\'efface. Je pars à la retraite, je ne réclame rien à personne. »',
    traceTitle: 'La boîte à biscuits', text: 'Au fond de la remise. Firmin y gardait les papiers signés par ceux à qui il prêtait de l\'argent.',
    fits: 'Chaque papier est barré d\'un grand trait. Le crayon est encore dans la boîte.', breaks: 'Sur chaque papier, il a entouré une date en rouge : lundi. Un huissier a signé dessous.',
    type: 'motif', explain: 'Firmin n\'effaçait rien. Un huissier allait tout réclamer lundi.',
  },
  {
    axis: 'mobile', id: 'silence', others: ['dette', 'vengeance'], key: 'registre',
    paperTitle: 'Le registre de l\'écluse', paper: 'Juillet, une ligne par jour, toujours la même écriture : « Rien à signaler. » La dernière ligne date d\'avant-hier.',
    traceTitle: 'La veste de Firmin', text: 'Elle pend au portemanteau du bureau. Dans la poche, une enveloppe déjà timbrée. Tu l\'ouvres.',
    fits: 'Une carte pour sa sœur : « Viens en août. On ira pêcher tous les deux. »', breaks: 'Pour le journal : une liste de nuits, et un plan annoté « danger ».',
    type: 'motif', explain: 'Firmin avait bien des choses à signaler, et il allait tout envoyer au journal.',
  },
  {
    axis: 'mobile', id: 'vengeance', others: ['dette', 'silence'], key: 'garde',
    paperTitle: 'Un rapport de 1986', paper: '« Noyade d\'un homme de trente ans dans l\'écluse, le 9 août. L\'éclusier était de repos ce jour-là. Il n\'a rien pu faire. »',
    traceTitle: 'Le vieux planning', text: 'Août 1986, punaisé derrière l\'armoire de sa chambre. Tu cherches la case du 9.',
    fits: 'On y lit : « Firmin, repos. » L\'encre a jauni avec le papier.', breaks: 'On y lit : « Firmin, de garde. » Quelqu\'un a essayé de gratter.',
    type: 'motif', explain: 'Firmin était de garde le jour de la noyade, et il l\'a caché.',
  },
]

const roles = (id: string, list: Role[]) => ({ roles: { [id]: list } })
const LIES: Role[] = ['menteur', 'coupable']
const NIGHT = { from: '22:45', to: '24:00' }

const suspectCards = suspects.flatMap(({ id, says, witness, second, nobody, elsewhere }, i): Card[] => [
  { id: `dit-${id}`, kind: 'dit', title: 'Déclaration', speaker: id, pile: 1, versions: [
    { id: 'seule', text: says, facts: [{ key: `alibi-${id}`, ...NIGHT, value: 'vrai' }] }] },
  { id: `temoin-${id}`, kind: 'dit', sure: true, title: 'Témoignage', speaker: witness.by, pile: i < 3 ? 1 : 2, versions: [
    { id: 'a', when: roles(id, ['honnete']), text: witness.fits, facts: [{ key: `alibi-${id}`, from: '22:45', to: '23:05', value: 'vrai' }] },
    { id: 'b', when: roles(id, LIES), text: witness.breaks, facts: [{ key: `alibi-${id}`, from: '22:45', to: '23:05', value: 'faux' }] }] },
  { id: `aveu-${id}`, kind: 'dit', title: 'Nouvelle version', speaker: id, pile: 'aveu', versions: [
    { id: 'seule', when: roles(id, LIES), text: second, facts: [{ key: `lieu-${id}`, ...NIGHT, value: 'quelqu-un' }] }] },
  { id: `trace-${id}`, kind: 'constat', title: nobody.title, pile: 2, versions: [
    { id: 'seule', when: roles(id, ['honnete', 'coupable']), text: nobody.text, facts: [{ key: `lieu-${id}`, ...NIGHT, value: 'personne' }] }] },
  { id: `loin-${id}`, kind: 'constat', title: elsewhere.title, pile: 2, versions: [
    { id: 'seule', when: roles(id, ['menteur']), text: elsewhere.text, facts: [`alibi-${id}`, `lieu-${id}`].map((key) => ({ key, from: '23:10', to: '23:30', value: 'ailleurs' })) }] },
])

const optionCards = options.flatMap(({ axis, id, others, key, paperTitle, paper, traceTitle, text, fits, breaks }): Card[] => [
  { id: `ecrit-${id}`, kind: 'dit', title: paperTitle, pile: 1, versions: [{ id: 'seule', text: paper, facts: [{ key, value: 'comme-ecrit' }] }] },
  { id: `constat-${id}`, kind: 'constat', title: traceTitle, pile: 2, versions: [
    { id: 'a', when: { [axis]: others }, text, detail: fits, facts: [{ key, value: 'comme-ecrit' }] },
    { id: 'b', when: { [axis]: [id] }, text, detail: breaks, facts: [{ key, value: 'autrement' }] }] },
])

const contradictions: Contradiction[] = [
  ...suspects.flatMap(({ id, witness, nobody, elsewhere }): Contradiction[] => [
    { cards: [`dit-${id}`, `temoin-${id}`], type: witness.type, explain: witness.explain, opens: `aveu-${id}` },
    { cards: [`dit-${id}`, `loin-${id}`], type: elsewhere.type, explain: elsewhere.explain, clears: id },
    { cards: [`aveu-${id}`, `trace-${id}`], type: nobody.type, explain: nobody.explain, proves: 'qui' },
    { cards: [`aveu-${id}`, `loin-${id}`], type: elsewhere.type, explain: elsewhere.explain }]),
  ...options.map(({ axis, id, type, explain }): Contradiction => (
    { cards: [`ecrit-${id}`, `constat-${id}`], type, explain, proves: axis === 'methode' ? 'comment' : 'pourquoi' })),
]

// Aucune intrigue n'a sa méthode et son mobile dans le même lieu : un lieu ne règle jamais les deux.
const PLACES: Lead[] = [
  { id: 'chambre', title: 'La chambre de Firmin', text: 'Sa table de nuit, un papier de 1986', cards: ['constat-somnifere', 'constat-vengeance'] },
  { id: 'bureau', title: 'Le bureau de l\'écluse', text: 'L\'armoire à outils, sa veste', cards: ['constat-vannes', 'constat-silence'] },
  { id: 'rive', title: 'L\'autre rive', text: 'La passerelle, puis la remise', cards: ['constat-passerelle', 'constat-dette'] },
]

const NAMES = [['odile', 'Odile Wavrin', 'batelière, mère de Théo'], ['theo', 'Théo Wavrin', 'livreur, fils d\'Odile'], ['raymond', 'Raymond Cazaud', 'patron du café'], ['helene', 'Hélène Sorbier', 'ingénieure du chantier'], ['denis', 'Denis Lavergne', 'vacancier, ex-mari d\'Hélène']] as const

export const ecluse: Case = {
  id: 'ecluse', version: 3, news: 'des pistes à choisir, et des textes plus clairs.', title: 'Le bief', liars: 2,
  colophon: {
    credits: [{ role: 'Textes et dessins', names: [{ name: 'Kestrafell, avec l\'aide de Claude' }] }],
    making: 'Titres en Playfair Display, texte en Libre Baskerville, boutons en Atkinson Hyperlegible. La couverture et les portraits imitent l\'aérographe des poches policiers des années 90. Ils sont peints par du code.',
    date: 'décembre 2026',
  },
  // Un poche policier des années 90 : papier jauni, encre noire, rouge de couverture.
  look: { paper: '#efdfba', lead: '#1e1316', soft: '#5c4338', edge: '#8a6a4c', white: '#fbf2da', accent: '#8f1a22', style: 'roman' },
  summary: 'Un canal, une nuit d\'orage, juillet 1994',
  sound: 'eau',
  intro: 'La nuit du 13 au 14 juillet 1994, au bord d\'un bief : un bout de canal fermé par deux écluses. Il fait trop chaud pour dormir. À onze heures moins vingt, un orage bref coupe le courant, et une branche coince la porte de l\'écluse du bas. Les deux bateaux à quai ne pourront pas repartir au matin. À l\'aube, on repêche Firmin Quesnoy, l\'éclusier. Il prenait sa retraite dans trois semaines. En tombant, il s\'est cogné la tête au mur du sas, puis il s\'est noyé. Sa vieille montre n\'aimait pas l\'eau : elle s\'est arrêtée à 23 h 20. Cinq personnes étaient là hier soir. La commissaire Bastiac les a gardées au café. Tu la secondes : tu es là depuis l\'aube, à ses côtés.',
  advice: 'Un innocent peut mentir pour protéger quelqu\'un. Même prise deux fois en défaut, une personne n\'a pas forcément tué.',
  suspects: NAMES.map(([id, name, who]) => ({ id, name, who, secret: suspects.find((x) => x.id === id)!.secret })),
  methods: [{ id: 'passerelle', name: 'Une passerelle sabotée' }, { id: 'somnifere', name: 'Endormi, puis poussé à l\'eau' }, { id: 'vannes', name: 'Emporté par les vannes' }],
  motives: [{ id: 'dette', name: 'Pour effacer une dette' }, { id: 'silence', name: 'Pour le faire taire' }, { id: 'vengeance', name: 'Pour venger un mort' }],
  twist: { title: 'Tes pistes', text: 'Après quatorze cartes, tu choisis où enquêter : la nuit de chaque suspect, et trois lieux. Tu n\'auras pas le temps de tout voir.' },
  leads: { free: 5, list: [
    ...suspects.map(({ id }, i): Lead => ({ id, suspect: id, title: NAMES[i][1], cards: [...(i < 3 ? [] : [`temoin-${id}`]), `trace-${id}`, `loin-${id}`] })),
    ...PLACES,
  ] },
  cards: [...suspectCards, ...optionCards],
  contradictions,
  intrigues: [
    { id: 'saisie', culprit: 'odile', method: 'vannes', motive: 'dette',
      story: 'Odile Wavrin devait à Firmin le prix de sa péniche. Il voulait tout, lundi, et l\'huissier allait saisir le bateau. Après la panne, Firmin est descendu à l\'échelle de l\'écluse, pour dégager la branche. Odile a forcé l\'armoire, pris la manivelle et ouvert les vannes. Elle vit sur l\'eau depuis toujours. Elle savait ce que le courant ferait.' },
    { id: 'livraisons', culprit: 'theo', method: 'passerelle', motive: 'silence',
      story: 'Les livraisons de nuit de Théo Wavrin n\'avaient pas de papiers. Firmin avait noté chaque date, et sa lettre au journal était prête. Après la dernière ronde, Théo a retiré deux goupilles de la passerelle. Il savait que Firmin la traversait chaque soir pour rentrer. Il a attendu dans le noir. Il espérait encore, dit-il, que Firmin ferait le tour par la route. Au matin, sa mère demandait encore qu\'on le laisse tranquille.' },
    { id: 'toit', culprit: 'raymond', method: 'somnifere', motive: 'dette',
      story: 'Raymond Cazaud remplissait chaque soir la bouteille à café de Firmin. Ils étaient amis depuis trente ans. Puis la lettre de l\'huissier est arrivée : le toit, à payer lundi, ou le café serait vendu. Raymond a pris dix comprimés sur la table de nuit et les a fait fondre dans le café du soir. Firmin s\'est endormi au bord de l\'eau. Raymond n\'a eu qu\'à le pousser.' },
    { id: 'plan', culprit: 'helene', method: 'somnifere', motive: 'silence',
      story: 'Les nouvelles portes de l\'écluse étaient dangereuses. Hélène Sorbier le savait, et elle avait signé quand même. Firmin avait trouvé l\'erreur sur le plan et il allait prévenir le journal. Elle est passée le voir, comme pour s\'excuser, et elle a mis dix comprimés dans son café. Quand il a vacillé au bord du sas, elle l\'a poussé d\'une main.' },
    { id: 'garde', culprit: 'helene', method: 'vannes', motive: 'vengeance',
      story: 'Hélène Sorbier avait demandé ce chantier pour une seule raison : lire les archives de l\'écluse. Le 9 août 1986, Firmin était de garde. Il avait bu, et il n\'a pas entendu Julien, le frère d\'Hélène, appeler. Cette nuit, il dégageait la branche en bas de l\'échelle quand elle a forcé l\'armoire et ouvert les vannes. Elle lui a laissé le temps de comprendre pourquoi.' },
    { id: 'aout', culprit: 'denis', method: 'passerelle', motive: 'vengeance',
      story: 'Chaque été, Denis Lavergne revenait photographier l\'écluse. Cette année, il a photographié un vieux planning, derrière une armoire. Firmin était de garde le jour où Julien s\'est noyé, et il avait menti à tout le monde. Après la dernière ronde, Denis a retiré deux goupilles de la passerelle. Puis, depuis l\'autre rive, il a crié le prénom de son ami. Firmin est venu.' },
  ],
}
