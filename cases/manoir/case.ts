// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient les solutions. Ne le lis pas si tu veux jouer.
// Textes provisoires du prototype, écrits avec l'aide de Claude.
import type { Card, Case, ClashType, Contradiction, Role } from '../../engine/rules/types'

interface SuspectCards {
  id: string
  says: string
  /** Le constat sur la déclaration. Le texte est commun, le détail tranche. */
  first: { key: string; from: string; to: string; claim: string; title: string; text: string; fits: string; breaks: string; real: string; type: ClashType; explain: string }
  confession: string
  /** Le constat sur l'aveu. `used` : quelqu'un y était. `unused` : personne. */
  second: { key: string; from: string; to: string; title: string; used: string; unused: string; type: ClashType; explain: string }
  pile: 1 | 2
}

const suspects: SuspectCards[] = [
  {
    id: 'solange', pile: 1,
    says: '« Je suis le médecin de la famille. J\'ai aussi signé tous les certificats de l\'usine. Ce soir, j\'ai lu dans ma chambre. L\'horloge du hall a sonné onze heures, puis j\'ai éteint. »',
    first: {
      key: 'horloge', from: '22:55', to: '23:05', claim: 'sonne', real: 'arretee',
      title: 'L\'horloge du hall', text: 'Une horloge plus haute que toi. La vitre du cadran est couverte de buée.',
      fits: 'Tu essuies la vitre. Elle marche, à deux minutes près.',
      breaks: 'Tu essuies la vitre. Les aiguilles ne bougent plus : onze heures moins vingt.',
      type: 'chronologique', explain: 'L\'horloge s\'est arrêtée à 22 h 40. Elle n\'a pas pu sonner onze heures.',
    },
    confession: '« Je n\'ai pas lu. J\'étais à la bibliothèque, à photographier des manuscrits qui ne sont pas à moi. Jusqu\'à onze heures passées. »',
    second: {
      key: 'bibliotheque', from: '22:40', to: '23:10', title: 'La clé de la bibliothèque',
      used: 'La bibliothèque est toujours fermée à clé. L\'unique clé pend à un clou, dans la cuisine. Une goutte de cire de bougie, encore molle, colle à l\'anneau.',
      unused: 'La bibliothèque est toujours fermée à clé. L\'unique clé pend à un clou, dans la cuisine. Une toile d\'araignée intacte la relie au clou.',
      type: 'spatiale', explain: 'La toile d\'araignée est intacte : personne n\'a pris la clé, donc personne n\'est entré dans la bibliothèque.',
    },
  },
  {
    id: 'victor', pile: 1,
    says: '« Edmond était mon oncle. Il payait mes dettes. De dix heures et demie à onze heures, j\'étais au téléphone avec ma banque de New York. Demandez-leur. »',
    first: {
      key: 'telephone', from: '22:30', to: '23:00', claim: 'marche', real: 'coupe',
      title: 'Le sapin', text: 'Devant le manoir, un sapin est couché sur le fil du téléphone. La ligne est morte.',
      fits: 'Il est posé sur une neige déjà épaisse. Il vient de tomber, juste avant votre arrivée.',
      breaks: 'Sous le tronc, l\'herbe est à peine blanche. Il est tombé avec les premiers flocons.',
      type: 'chronologique', explain: 'La neige a commencé à dix heures. Le sapin est tombé tout de suite : à dix heures et demie, plus de téléphone.',
    },
    confession: '« J\'étais au garage. Je fouillais la voiture de mon oncle, moteur allumé pour ne pas geler. J\'en suis sorti à onze heures. »',
    second: {
      key: 'voiture', from: '22:40', to: '23:00', title: 'La voiture du garage',
      used: 'Une vieille berline grise. Tu poses la main sur le capot. Il est tiède, et le givre du pare-brise a fondu.',
      unused: 'Une vieille berline grise. Tu poses la main sur le capot. Il est glacé, et le givre du pare-brise est intact.',
      type: 'spatiale', explain: 'Le capot est froid et le givre est intact. Le moteur n\'a pas tourné de la soirée.',
    },
  },
  {
    id: 'irene', pile: 1,
    says: '« Vingt ans que je suis sa secrétaire. Je signe même à sa place, et il me lègue la maison du lac. Ce soir, j\'ai tapé son courrier dans ma chambre. Six pages, finies à onze heures. »',
    first: {
      key: 'courrier', from: '22:30', to: '23:00', claim: 'tape', real: 'pas-tape',
      title: 'La machine à écrire', text: 'La machine de la secrétaire, dans sa chambre. Il n\'y en a pas d\'autre au manoir. Tu retires la housse.',
      fits: 'Tu tapes une lettre pour voir. Elle sort bien noire, et l\'encre te tache le doigt.',
      breaks: 'Tu tapes une lettre pour voir. Le papier reste blanc : le ruban a séché depuis longtemps.',
      type: 'spatiale', explain: 'Le ruban est sec depuis longtemps. Personne n\'a tapé six pages ce soir avec cette machine.',
    },
    confession: '« Je n\'ai rien tapé. J\'étais à la cave. Je bois un peu, le soir. J\'ai vidé une bouteille en bas, seule, jusqu\'à onze heures. »',
    second: {
      key: 'cave', from: '22:30', to: '23:00', title: 'La porte de la cave',
      used: 'Des caisses livrées ce matin bouchent le passage. La corde du livreur est coupée, et on les a poussées pour passer.',
      unused: 'Des caisses livrées ce matin bouchent le passage. La corde du livreur les tient toujours serrées contre la porte.',
      type: 'spatiale', explain: 'La corde du livreur est intacte. Personne n\'est descendu à la cave depuis ce matin.',
    },
  },
  {
    id: 'basile', pile: 2,
    says: '« Je suis l\'intendant. Mon frère Luc travaillait à l\'usine. Depuis 1971, pas une lettre. Ce soir, j\'ai fermé les volets du salon un peu avant dix heures, avant la neige. »',
    first: {
      key: 'volets', from: '22:00', to: '22:40', claim: 'fermes', real: 'ouverts',
      title: 'Les volets du salon', text: 'Le salon donne sur le parc. Les volets sont fermés. Tu ouvres la fenêtre.',
      fits: 'Entre les volets et la vitre, tu trouves seulement des feuilles mortes, bien sèches.',
      breaks: 'Entre les volets et la vitre, tu trouves une bande de neige, épaisse d\'un doigt.',
      type: 'chronologique', explain: 'La neige a eu le temps de s\'accumuler. Les volets ont été fermés bien après dix heures, pas avant la neige.',
    },
    confession: '« Les volets, je les ai fermés en retard, au réveil. Je dormais à l\'écurie, dans la paille. Quarante ans de service, et je m\'endors comme un gamin. »',
    second: {
      key: 'ecurie', from: '22:00', to: '23:10', title: 'L\'écurie',
      used: 'Une seule stalle est garnie de paille. Tu y vois un creux, long comme un homme. Un chat s\'y installe.',
      unused: 'Une seule stalle est garnie de paille. La paille est bien lisse, sans un creux. Un chat hésite à y monter.',
      type: 'spatiale', explain: 'La paille n\'a pas un creux. Personne n\'a dormi là.',
    },
  },
  {
    id: 'nadia', pile: 2,
    says: '« Je suis pianiste, invitée à jouer demain. Mon père était ouvrier d\'Edmond. Je ne l\'ai pas revu depuis mes huit ans. J\'ai répété au piano de dix heures à onze heures. »',
    first: {
      key: 'piano', from: '22:00', to: '23:00', claim: 'joue', real: 'muet',
      title: 'Le piano', text: 'Le seul piano du manoir. Le couvercle est levé, une partition est ouverte. Tu regardes les touches de près.',
      fits: 'Elles portent des traces de doigts toutes fraîches.',
      breaks: 'Elles sont grises de poussière, d\'un bout à l\'autre.',
      type: 'spatiale', explain: 'La poussière est intacte. Personne n\'a joué ce soir.',
    },
    confession: '« Je n\'ai pas joué. Mes mains tremblent trop, depuis un an. J\'ai marché dans la serre jusqu\'à onze heures, pour me calmer. »',
    second: {
      key: 'serre', from: '22:00', to: '23:00', title: 'La serre',
      used: 'L\'unique allée a été ratissée dans l\'après-midi. Des traces de talons fins la suivent d\'un bout à l\'autre.',
      unused: 'L\'unique allée a été ratissée dans l\'après-midi. Les lignes du râteau sont nettes, sans une trace de pas.',
      type: 'spatiale', explain: 'Les lignes du râteau sont intactes. Personne n\'a marché dans la serre.',
    },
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
  fits: string
  breaks: string
  type: ClashType
  explain: string
}

const options: OptionCards[] = [
  {
    axis: 'methode', id: 'poison', others: ['chute', 'gaz'], key: 'digitaline',
    paperTitle: 'L\'inventaire de la pharmacie', paper: 'Écrit hier : « Digitaline, pour le cœur de Monsieur. Trois flacons de réserve. Pas ouverts depuis l\'été. »',
    traceTitle: 'L\'armoire à pharmacie',
    fits: 'Tout au fond, trois flacons de digitaline. La même poussière couvre les trois bouchons.',
    breaks: 'Tout au fond, trois flacons de digitaline. La poussière ne couvre que deux bouchons.',
    type: 'spatiale', explain: 'Un des flacons a été ouvert tout récemment.',
  },
  {
    axis: 'methode', id: 'chute', others: ['poison', 'gaz'], key: 'escalier',
    paperTitle: 'Le carnet d\'entretien', paper: 'À la date d\'hier : « Escalier du bureau. Tapis recloué, marche par marche. Solide pour dix ans. »',
    traceTitle: 'L\'escalier du bureau',
    fits: 'Il mène aux étagères du haut. Tu tires sur le tapis, à la cinquième marche. Il résiste.',
    breaks: 'Il mène aux étagères du haut. Tu tires sur le tapis, à la cinquième marche. Il se soulève : les clous ont disparu.',
    type: 'spatiale', explain: 'Le tapis était cloué hier. Depuis, on l\'a décloué.',
  },
  {
    axis: 'methode', id: 'gaz', others: ['poison', 'chute'], key: 'conduit',
    paperTitle: 'La facture du ramoneur', paper: 'Datée de ce matin : « Poêle du bureau. Conduit ramoné, dégagé sur toute la hauteur. Payé. »',
    traceTitle: 'Le poêle du bureau',
    fits: 'Le feu est éteint. Tu approches une allumette du conduit. La flamme se penche, aspirée vers le haut.',
    breaks: 'Le feu est éteint. Tu approches une allumette du conduit. La flamme reste droite : rien ne l\'aspire.',
    type: 'spatiale', explain: 'L\'air ne passe plus. On a bouché le conduit après le ramonage.',
  },
  {
    axis: 'mobile', id: 'argent', others: ['silence', 'vengeance'], key: 'testament',
    paperTitle: 'La lettre du notaire', paper: 'Reçue avant-hier : « Cher Edmond, c\'est bien noté : vous ne changerez plus rien à votre testament. »',
    traceTitle: 'La corbeille à papier',
    fits: 'Trois brouillons datés de ce soir. Tous commencent par : « Cher ami, votre vin était imbuvable. »',
    breaks: 'Trois brouillons datés de ce soir. Tous commencent par : « Ceci annule mon ancien testament. »',
    type: 'motif', explain: 'Edmond Sauvaire réécrivait son testament ce soir même.',
  },
  {
    axis: 'mobile', id: 'silence', others: ['argent', 'vengeance'], key: 'lundi',
    paperTitle: 'L\'agenda de la victime', paper: 'Pour la semaine prochaine, une seule ligne, de sa main : « Repos. Je ne vois personne, je ne bouge pas d\'ici. »',
    traceTitle: 'Le manteau de la victime',
    fits: 'Dans la poche, un billet de train déjà poinçonné, du mois dernier, et la carte d\'un fleuriste.',
    breaks: 'Dans la poche, un billet de train pour lundi, sans retour, et la carte d\'un juge d\'instruction.',
    type: 'motif', explain: 'Edmond Sauvaire allait voir un juge lundi, et il le cachait.',
  },
  {
    axis: 'mobile', id: 'vengeance', others: ['argent', 'silence'], key: 'incendie',
    paperTitle: 'Une coupure de presse', paper: 'Mars 1971 : « L\'usine Sauvaire en cendres. Le patron rassure : tous les ouvriers sont sortis à temps. »',
    traceTitle: 'La photo encadrée',
    fits: 'Des ouvriers devant l\'usine brûlée. Au dos : « Avril 1971. Ils étaient douze, ils sont douze. »',
    breaks: 'Des ouvriers devant l\'usine brûlée. Au dos : « Avril 1971. Ils étaient douze. Un mort, onze vivants. »',
    type: 'motif', explain: 'Un ouvrier est mort dans l\'incendie, et Edmond Sauvaire l\'a caché.',
  },
]

const roles = (id: string, list: Role[]) => ({ roles: { [id]: list } })
const LIES: Role[] = ['menteur', 'coupable']

const suspectCards = suspects.flatMap(({ id, says, first, confession, second, pile }): Card[] => [
  { id: `dit-${id}`, kind: 'dit', title: 'Déclaration', speaker: id, pile: 1, versions: [
    { id: 'seule', text: says, facts: [{ key: first.key, from: first.from, to: first.to, value: first.claim }] }] },
  { id: `lieu-${id}`, kind: 'constat', title: first.title, pile, versions: [
    { id: 'a', when: roles(id, ['honnete']), text: first.text, detail: first.fits, facts: [{ key: first.key, from: first.from, to: first.to, value: first.claim }] },
    { id: 'b', when: roles(id, LIES), text: first.text, detail: first.breaks, facts: [{ key: first.key, from: first.from, to: first.to, value: first.real }] }] },
  { id: `aveu-${id}`, kind: 'dit', title: 'Nouvelle version', speaker: id, pile: 'aveu', versions: [
    { id: 'seule', when: roles(id, LIES), text: confession, facts: [{ key: second.key, from: second.from, to: second.to, value: 'quelqu-un' }] }] },
  { id: `trace-${id}`, kind: 'constat', title: second.title, pile: 2, versions: [
    { id: 'a', when: roles(id, ['menteur']), text: second.used, facts: [{ key: second.key, from: second.from, to: second.to, value: 'quelqu-un' }] },
    { id: 'b', when: roles(id, ['honnete', 'coupable']), text: second.unused, facts: [{ key: second.key, from: second.from, to: second.to, value: 'personne' }] }] },
])

const optionCards = options.flatMap(({ axis, id, others, key, paperTitle, paper, traceTitle, fits, breaks }): Card[] => [
  { id: `ecrit-${id}`, kind: 'dit', title: paperTitle, pile: 1, versions: [{ id: 'seule', text: paper, facts: [{ key, value: 'comme-ecrit' }] }] },
  { id: `constat-${id}`, kind: 'constat', title: traceTitle, pile: 2, versions: [
    { id: 'a', when: { [axis]: others }, text: fits, facts: [{ key, value: 'comme-ecrit' }] },
    { id: 'b', when: { [axis]: [id] }, text: breaks, facts: [{ key, value: 'autrement' }] }] },
])

const contradictions: Contradiction[] = [
  ...suspects.flatMap(({ id, first, second }): Contradiction[] => [
    { cards: [`dit-${id}`, `lieu-${id}`], type: first.type, explain: first.explain, opens: `aveu-${id}` },
    { cards: [`aveu-${id}`, `trace-${id}`], type: second.type, explain: second.explain, proves: 'qui' }]),
  ...options.map(({ axis, id, type, explain }): Contradiction => (
    { cards: [`ecrit-${id}`, `constat-${id}`], type, explain, proves: axis === 'methode' ? 'comment' : 'pourquoi' })),
]

export const manoir: Case = {
  id: 'manoir', version: 1, title: 'Le manoir', liars: 2,
  colophon: {
    credits: [{ role: 'Textes et dessins', names: [{ name: 'Kestrafell, avec l\'aide de Claude' }] }],
    making: 'Titres en Gloock, texte en Atkinson Hyperlegible. Les dessins imitent la mine de plomb sur papier crème. Aucune main n\'a tenu le crayon : c\'est du code qui trace chaque trait.',
    date: 'décembre 2026',
  },
  summary: 'Un manoir sous la neige, novembre 1991',
  sound: 'crayon',
  intro: 'Un vendredi de novembre 1991. Edmond Sauvaire, ancien industriel, est mort dans son bureau, au pied du petit escalier, une tasse de tisane renversée près du poêle. C\'était entre dix heures et demie et onze heures du soir. La neige tombe depuis dix heures. Plus tard, Basile Tessan, l\'intendant, a trouvé le corps et sonné la cloche d\'alarme. Un voisin l\'a entendue et a prévenu le village. À minuit, tu arrives avec la commissaire Bastiac. La neige bloque la route derrière vous. Dans la maison, il y a cinq suspects.',
  suspects: [
    { id: 'solange', name: 'Solange Maes', who: 'médecin de la famille' },
    { id: 'victor', name: 'Victor Sauvaire', who: 'neveu d\'Edmond' },
    { id: 'irene', name: 'Irène Colson', who: 'secrétaire d\'Edmond' },
    { id: 'basile', name: 'Basile Tessan', who: 'intendant du manoir' },
    { id: 'nadia', name: 'Nadia Ferrand', who: 'pianiste invitée' },
  ],
  methods: [{ id: 'poison', name: 'Une tisane empoisonnée' }, { id: 'chute', name: 'Une chute provoquée' }, { id: 'gaz', name: 'La fumée du poêle' }],
  motives: [{ id: 'argent', name: 'Pour l\'argent' }, { id: 'silence', name: 'Pour le faire taire' }, { id: 'vengeance', name: 'Pour se venger' }],
  cards: [...suspectCards, ...optionCards],
  contradictions,
  intrigues: [
    { id: 'ordonnances', culprit: 'solange', method: 'gaz', motive: 'silence',
      story: 'Pendant dix ans, Solange Maes a signé de faux certificats pour l\'usine Sauvaire. Edmond, malade, voulait tout dire à un juge lundi. Elle est montée au grenier et a bourré le conduit du poêle avec un drap. Un médecin sait combien de temps il faut. Elle a attendu dans le couloir, sa montre à la main.' },
    { id: 'heritier', culprit: 'victor', method: 'poison', motive: 'argent',
      story: 'Victor Sauvaire avait déjà dépensé l\'héritage. Ce soir, il a trouvé son oncle en train de réécrire son testament. Il a pris la digitaline dans l\'armoire et l\'a versée dans la tisane. Puis il est resté bavarder, très gentiment, jusqu\'à ce que la tasse tombe.' },
    { id: 'dictee', culprit: 'irene', method: 'chute', motive: 'silence',
      story: 'Irène Colson tapait tout, même les faux bilans, et signait parfois à la place du patron. Quand Edmond a parlé de tout avouer à un juge, elle a compris qui irait en prison. Elle a décloué le tapis de l\'escalier. Ensuite, elle lui a demandé un dossier rangé sur l\'étagère du haut.' },
    { id: 'legs', culprit: 'irene', method: 'gaz', motive: 'argent',
      story: 'Edmond avait promis à Irène Colson la maison du lac, pour vingt ans de patience. Ce soir, elle a lu son nouveau brouillon : la maison n\'y était plus. Elle a bouché le conduit du poêle depuis le grenier. Puis elle a refermé la porte du bureau, doucement, comme chaque soir.' },
    { id: 'douzieme', culprit: 'basile', method: 'poison', motive: 'vengeance',
      story: 'Le douzième ouvrier s\'appelait Luc Tessan. Il avait dix-neuf ans, et c\'était le frère de Basile. On avait dit à la famille qu\'il était parti à l\'étranger. Vingt ans plus tard, Basile a lu le dos de la photo encadrée, et il a compris ce que son patron cachait. Basile a préparé la tisane lui-même, comme tous les soirs. Il a compté les gouttes.' },
    { id: 'concert', culprit: 'nadia', method: 'chute', motive: 'vengeance',
      story: 'Nadia Ferrand n\'a pas été invitée par hasard : elle avait tout fait pour l\'être. Son père est mort dans l\'usine en 1971, et on lui avait fait croire qu\'il avait abandonné sa famille. Elle a décloué le tapis avec un coupe-papier. Edmond était en haut de l\'escalier quand elle l\'a appelé d\'en bas. Il s\'est retourné trop vite, et le tapis a glissé.' },
  ],
}
