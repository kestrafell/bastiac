// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient les solutions. Ne le lis pas si tu veux jouer.
// Textes provisoires du prototype, écrits avec l'aide de Claude.
import type { Card, Case, ClashType, Contradiction, Role } from '../../engine/rules/types'

/*
 * Au manoir, la deuxième version d'un innocent tient, et celle du coupable tombe.
 * Ici, elle tombe pour les trois menteurs. Il faut lire ce qui la fait tomber :
 * un lieu où personne n'est venu ne sauve personne, une trace loin de l'écluse à 23 h 20 innocente.
 */
interface SuspectCards {
  id: string
  says: string
  /** Un autre suspect dit ce qu'il a vu ou entendu juste après la panne. Il dit vrai. */
  witness: { by: string; fits: string; breaks: string; type: ClashType; explain: string }
  second: string
  /** Le lieu de la deuxième version : personne n'y était. Vu quand le suspect est honnête ou coupable. */
  nobody: { title: string; text: string; type: ClashType; explain: string }
  /** Où était l'innocent qui ment, loin de l'écluse. */
  elsewhere: { title: string; text: string; type: ClashType; explain: string }
}

const suspects: SuspectCards[] = [
  {
    id: 'odile',
    says: '« Firmin m\'avait prêté de quoi garder ma péniche. Dès la panne, j\'ai vidé l\'eau de la cale, à la lampe, jusqu\'à minuit. Mon fils Théo n\'a rien à voir là-dedans. »',
    witness: {
      by: 'raymond', fits: '« Juste après la panne, j\'ai regardé la péniche d\'Odile. Une lampe allait et venait dans la cale. »',
      breaks: '« Juste après la panne, j\'ai regardé la péniche d\'Odile. Tout était noir, même la cale. »',
      type: 'spatiale', explain: 'Pas de lampe dans la cale : Odile n\'y était pas.',
    },
    second: '« J\'avais peur que vous accusiez Théo. Je n\'étais pas à bord. Je rinçais mes draps au lavoir, de la panne jusqu\'à minuit. »',
    nobody: { title: 'Le lavoir', text: 'Un lavoir couvert, au bord du chemin. Le bassin est à sec : la pompe est démontée depuis le printemps.', type: 'spatiale', explain: 'Le lavoir n\'a plus d\'eau depuis le printemps. Personne n\'y a rincé de draps.' },
    elsewhere: { title: 'Le répondeur des gendarmes', text: 'Un message de 23 h 20 : « Ici Odile Wavrin. J\'appelle de la cabine du village. Vous n\'avez pas vu mon fils ? » Le village est à trois kilomètres.', type: 'chronologique', explain: 'À 23 h 20, Odile téléphonait du village. Elle n\'était pas au lavoir.' },
  },
  {
    id: 'theo',
    says: '« Firmin n\'aimait pas mes livraisons de nuit. Hier, je n\'ai pas bougé. Dès la panne, j\'ai réparé ma mobylette dans le hangar. Le moteur a toussé jusqu\'à minuit. »',
    witness: {
      by: 'denis', fits: '« Juste après la panne, on entendait tout. Dans le hangar, une mobylette toussait sans démarrer. »',
      breaks: '« Juste après la panne, on entendait tout. Dans le hangar, rien. Pas un bruit de moteur. »',
      type: 'spatiale', explain: 'Aucun moteur ne tournait dans le hangar. Théo n\'y réparait rien.',
    },
    second: '« J\'avais peur pour ma mère. Je n\'étais pas au hangar. Je pêchais l\'anguille au vieux ponton, de la panne jusqu\'à minuit. »',
    nobody: { title: 'Le vieux ponton', text: 'On n\'y va que par un passage de vase. L\'orage l\'a rendue toute lisse. Personne n\'y a marché depuis.', type: 'chronologique', explain: 'La vase est lisse depuis l\'orage. Personne n\'est allé au ponton après la panne.' },
    elsewhere: { title: 'Le poignet de Théo', text: 'Un tampon à l\'encre bleue, sous sa manche : « Bal des pompiers, entré à 23 h 15 ». Le bal était à huit kilomètres d\'ici.', type: 'chronologique', explain: 'À 23 h 15, Théo entrait au bal, à huit kilomètres. Il n\'était pas au ponton.' },
  },
  {
    id: 'raymond',
    says: '« Je tiens le café d\'en face. Firmin m\'avait avancé l\'argent du toit. Dès la panne, j\'ai allumé une bougie au comptoir et j\'ai fait mes comptes, jusqu\'à minuit. »',
    witness: {
      by: 'helene', fits: '« Juste après la panne, j\'ai cherché une lumière. Il y avait une bougie au café, sur le comptoir. »',
      breaks: '« Juste après la panne, j\'ai cherché une lumière. Le café était noir, et la porte fermée à clé. »',
      type: 'spatiale', explain: 'Pas de bougie au café, et la porte était fermée. Raymond n\'y faisait pas ses comptes.',
    },
    second: '« Je voulais protéger Odile. Le café était fermé, c\'est vrai. J\'étais au potager, à tendre une bâche sur mes tomates, de la panne jusqu\'à minuit. »',
    nobody: { title: 'Le potager', text: 'Derrière le café. L\'orage a couché les tomates. La bâche est encore pliée sur son étagère, avec l\'étiquette du magasin.', type: 'spatiale', explain: 'La bâche n\'a jamais servi. Personne ne l\'a tendue sur les tomates.' },
    elsewhere: { title: 'Le tablier de Raymond', text: 'Dans la poche, un ticket de banque : « Retrait, 23 h 18 ». Le distributeur est en ville, à douze kilomètres. Au dos, au crayon : « Pour Odile ».', type: 'chronologique', explain: 'À 23 h 18, Raymond retirait de l\'argent en ville, à douze kilomètres. Il n\'était pas au potager.' },
  },
  {
    id: 'helene',
    says: '« Je suis l\'ingénieure. Je viens rendre l\'écluse automatique, et Firmin critiquait mon chantier. Dès la panne, j\'ai travaillé dans ma cabane, groupe électrogène allumé, jusqu\'à minuit. »',
    witness: {
      by: 'theo', fits: '« Juste après la panne, le chantier faisait un boucan. C\'était le groupe électrogène d\'Hélène. »',
      breaks: '« Juste après la panne, plus un bruit au chantier. Le groupe électrogène d\'Hélène ne tournait pas. »',
      type: 'spatiale', explain: 'Le groupe électrogène ne tournait pas. Hélène ne travaillait pas dans sa cabane.',
    },
    second: '« Je pensais à Denis, j\'ai voulu l\'aider. La cabane était vide. J\'étais dans ma voiture, à relire mes plans, de la panne jusqu\'à minuit. »',
    nobody: { title: 'La voiture d\'Hélène', text: 'Elle est garée sous un tilleul. L\'orage a collé des feuilles en travers de chaque portière. Aucune n\'est déchirée.', type: 'chronologique', explain: 'Les feuilles collées par l\'orage sont intactes. Personne n\'a ouvert la voiture depuis.' },
    elsewhere: { title: 'Le sac d\'Hélène', text: 'Un ticket de péage : « Entrée, 23 h 21 ». L\'autoroute est à vingt kilomètres. Au dos, une adresse : celle de l\'avocat de Denis.', type: 'chronologique', explain: 'À 23 h 21, Hélène passait un péage, à vingt kilomètres. Elle ne relisait pas ses plans dans sa voiture garée.' },
  },
  {
    id: 'denis',
    says: '« Je suis en vacances. Hélène est mon ex-femme. Notre fils Julien s\'est noyé ici en 1986. Dès la panne, j\'ai joué de l\'harmonica sur mon bateau, jusqu\'à minuit. »',
    witness: {
      by: 'odile', fits: '« Juste après la panne, il y avait les grenouilles, et l\'harmonica sur le bateau de Denis. »',
      breaks: '« Juste après la panne, il n\'y avait que les grenouilles. Pas d\'harmonica sur le bateau de Denis. »',
      type: 'spatiale', explain: 'Personne ne jouait de l\'harmonica. Denis n\'était pas sur son bateau.',
    },
    second: '« J\'ai voulu couvrir Hélène. Je n\'ai pas joué. J\'étais devant la croix de Julien. J\'y ai fait brûler une bougie, de la panne jusqu\'à minuit. »',
    nobody: { title: 'La croix de Julien', text: 'Une croix de bois, à l\'abri sous un arbre creux. Trois bougies sont posées au pied. Leurs mèches sont encore blanches.', type: 'spatiale', explain: 'Aucune bougie n\'a brûlé devant la croix : les mèches sont blanches.' },
    elsewhere: { title: 'La photo de Denis', text: 'Une photo instantanée, prise à bout de bras. Denis est devant l\'église du village, à trois kilomètres. L\'horloge marque 23 h 20, et le sol est trempé.', type: 'chronologique', explain: 'À 23 h 20, Denis était devant l\'église du village. Il n\'était pas près de la croix.' },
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
    axis: 'methode', id: 'passerelle', others: ['somnifere', 'vannes'], key: 'boulons',
    paperTitle: 'La fiche de sécurité', paper: 'Remplie hier matin : « Passerelle au-dessus du sas. Quatre boulons, serrés à fond. Rien ne bouge. »',
    traceTitle: 'La passerelle', text: 'Quelques planches de fer au-dessus de l\'eau. Firmin la traversait chaque soir. Tu essaies les boulons.',
    fits: 'Ils sont quatre. Aucun ne tourne, même avec une clé.', breaks: 'Ils sont quatre. Deux tournent entre tes doigts.',
    type: 'spatiale', explain: 'Les boulons étaient serrés hier matin. Depuis, on en a desserré deux.',
  },
  {
    axis: 'methode', id: 'somnifere', others: ['passerelle', 'vannes'], key: 'comprimes',
    paperTitle: 'L\'ordonnance de Firmin', paper: 'Datée d\'avant-hier : « Somnifère, une boîte de trente. Un seul comprimé chaque soir, au coucher. »',
    traceTitle: 'La boîte de somnifères', text: 'Sur la table de nuit de Firmin, à côté de sa bouteille à café. La boîte est entamée.',
    fits: 'Tu comptes les comprimés. Il en reste vingt-neuf.', breaks: 'Tu comptes les comprimés. Il en reste dix-neuf.',
    type: 'chronologique', explain: 'En deux jours, il devait manquer un ou deux comprimés. Il en manque onze.',
  },
  {
    axis: 'methode', id: 'vannes', others: ['passerelle', 'somnifere'], key: 'manivelle',
    paperTitle: 'Le mot sur la porte', paper: 'De la main de Firmin : « 22 h 45. Panne. Vannes fermées. J\'ai remis la manivelle sous clé. Attendez le matin. »',
    traceTitle: 'La manivelle des vannes', text: 'Sans courant, il faut cette barre de fer pour ouvrir les vannes et vider l\'écluse.',
    fits: 'Elle est au mur, dans son armoire. Le cadenas est fermé.', breaks: 'L\'armoire est ouverte. La barre est restée sur une vanne.',
    type: 'spatiale', explain: 'Firmin avait rangé la manivelle. Quelqu\'un l\'a reprise pour ouvrir les vannes.',
  },
  {
    axis: 'mobile', id: 'dette', others: ['silence', 'vengeance'], key: 'dettes',
    paperTitle: 'Le carnet de Firmin', paper: 'La dernière page : « Ce qu\'on me doit, je l\'efface. Je pars à la retraite, je ne réclame rien à personne. »',
    traceTitle: 'La boîte à biscuits', text: 'Firmin y rangeait les papiers signés par ceux à qui il prêtait de l\'argent.',
    fits: 'Il a barré chaque papier, et écrit dessous : « Oublié. »', breaks: 'Sur chaque papier, une lettre d\'huissier : « Payez lundi. »',
    type: 'motif', explain: 'Firmin n\'effaçait rien. Il réclamait tout son argent pour lundi.',
  },
  {
    axis: 'mobile', id: 'silence', others: ['dette', 'vengeance'], key: 'registre',
    paperTitle: 'Le registre de l\'écluse', paper: 'Pour tout le mois de juillet, Firmin a noté : « Nuits calmes. Chantier sans défaut. Rien à signaler. »',
    traceTitle: 'La veste de Firmin', text: 'Dans la poche, une enveloppe déjà timbrée, prête à partir. Tu l\'ouvres.',
    fits: 'Une carte pour sa sœur : « Il fait chaud. Viens en août. »', breaks: 'Pour le juge : une liste de nuits, et un plan annoté « danger ».',
    type: 'motif', explain: 'Firmin avait bien des choses à signaler, et il allait tout envoyer au juge.',
  },
  {
    axis: 'mobile', id: 'vengeance', others: ['dette', 'silence'], key: 'garde',
    paperTitle: 'Un rapport de 1986', paper: '« Noyade d\'un enfant dans l\'écluse, le 9 août. L\'éclusier était de repos ce jour-là. Il n\'a rien pu faire. »',
    traceTitle: 'Le vieux planning', text: 'Août 1986, punaisé derrière une armoire. Tu cherches la case du 9.',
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
  { id: `temoin-${id}`, kind: 'dit', title: 'Témoignage', speaker: witness.by, pile: i < 3 ? 1 : 2, versions: [
    { id: 'a', when: roles(id, ['honnete']), text: witness.fits, facts: [{ key: `alibi-${id}`, from: '22:45', to: '22:50', value: 'vrai' }] },
    { id: 'b', when: roles(id, LIES), text: witness.breaks, facts: [{ key: `alibi-${id}`, from: '22:45', to: '22:50', value: 'faux' }] }] },
  { id: `aveu-${id}`, kind: 'dit', title: 'Nouvelle version', speaker: id, pile: 'aveu', versions: [
    { id: 'seule', when: roles(id, LIES), text: second, facts: [{ key: `lieu-${id}`, ...NIGHT, value: 'quelqu-un' }] }] },
  { id: `trace-${id}`, kind: 'constat', title: nobody.title, pile: 2, versions: [
    { id: 'seule', when: roles(id, ['honnete', 'coupable']), text: nobody.text, facts: [{ key: `lieu-${id}`, ...NIGHT, value: 'personne' }] }] },
  { id: `loin-${id}`, kind: 'constat', title: elsewhere.title, pile: 2, versions: [
    { id: 'seule', when: roles(id, ['menteur']), text: elsewhere.text, facts: [{ key: `lieu-${id}`, from: '23:10', to: '23:30', value: 'ailleurs' }] }] },
])

const optionCards = options.flatMap(({ axis, id, others, key, paperTitle, paper, traceTitle, text, fits, breaks }): Card[] => [
  { id: `ecrit-${id}`, kind: 'dit', title: paperTitle, pile: axis === 'methode' ? 1 : 2, versions: [{ id: 'seule', text: paper, facts: [{ key, value: 'comme-ecrit' }] }] },
  { id: `constat-${id}`, kind: 'constat', title: traceTitle, pile: axis === 'methode' ? 2 : 1, versions: [
    { id: 'a', when: { [axis]: others }, text, detail: fits, facts: [{ key, value: 'comme-ecrit' }] },
    { id: 'b', when: { [axis]: [id] }, text, detail: breaks, facts: [{ key, value: 'autrement' }] }] },
])

const contradictions: Contradiction[] = [
  ...suspects.flatMap(({ id, witness, nobody, elsewhere }): Contradiction[] => [
    { cards: [`dit-${id}`, `temoin-${id}`], type: witness.type, explain: witness.explain, opens: `aveu-${id}` },
    { cards: [`aveu-${id}`, `trace-${id}`], type: nobody.type, explain: nobody.explain, proves: 'qui' },
    { cards: [`aveu-${id}`, `loin-${id}`], type: elsewhere.type, explain: elsewhere.explain }]),
  ...options.map(({ axis, id, type, explain }): Contradiction => (
    { cards: [`ecrit-${id}`, `constat-${id}`], type, explain, proves: axis === 'methode' ? 'comment' : 'pourquoi' })),
]

export const ecluse: Case = {
  id: 'ecluse', version: 1, title: 'Le bief', liars: 2,
  intro: 'La nuit du 13 au 14 juillet 1994, au bord d\'un bief : un bout de canal fermé par deux écluses. Il fait trop chaud pour dormir. À onze heures moins vingt, un orage bref coupe le courant et bloque l\'écluse du bas. Deux bateaux restent à quai. À l\'aube, on repêche Firmin Quesnoy, l\'éclusier. Il prenait sa retraite dans trois semaines. Sa montre s\'est arrêtée quand il est tombé à l\'eau : 23 h 20. Cinq personnes étaient là hier soir. Bastiac les a gardées au café.',
  advice: 'Ici, on ment aussi pour protéger quelqu\'un. Une personne prise deux fois en défaut n\'a pas forcément tué. Demande-toi où elle était à 23 h 20.',
  suspects: [
    { id: 'odile', name: 'Odile Wavrin' },
    { id: 'theo', name: 'Théo Wavrin' },
    { id: 'raymond', name: 'Raymond Cazaud' },
    { id: 'helene', name: 'Hélène Sorbier' },
    { id: 'denis', name: 'Denis Lavergne' },
  ],
  methods: [{ id: 'passerelle', name: 'Une passerelle sabotée' }, { id: 'somnifere', name: 'Un somnifère dans son café' }, { id: 'vannes', name: 'Les vannes ouvertes sur lui' }],
  motives: [{ id: 'dette', name: 'Pour effacer une dette' }, { id: 'silence', name: 'Pour le faire taire' }, { id: 'vengeance', name: 'Pour venger un mort' }],
  cards: [...suspectCards, ...optionCards],
  contradictions,
  intrigues: [
    { id: 'saisie', culprit: 'odile', method: 'vannes', motive: 'dette',
      story: 'Odile Wavrin devait à Firmin le prix de sa péniche. Il voulait tout, lundi, et l\'huissier allait saisir le bateau. Après la panne, Firmin est descendu à l\'échelle de l\'écluse, pour dégager une branche. Odile a pris la manivelle dans l\'armoire et elle a ouvert les vannes. Le courant l\'a emporté. Elle connaît l\'eau depuis toujours.' },
    { id: 'livraisons', culprit: 'theo', method: 'passerelle', motive: 'silence',
      story: 'Les livraisons de nuit de Théo Wavrin n\'avaient pas de papiers. Firmin avait noté chaque date, et sa lettre au juge était prête. Théo a desserré deux boulons de la passerelle avec la clé de sa mobylette. Il savait que Firmin la traversait chaque soir. Il a attendu dans le noir. Il espérait encore, dit-il, que Firmin resterait chez lui.' },
    { id: 'toit', culprit: 'raymond', method: 'somnifere', motive: 'dette',
      story: 'Raymond Cazaud remplissait chaque soir la bouteille à café de Firmin. Ils étaient amis depuis trente ans. Puis la lettre de l\'huissier est arrivée : le toit, à payer lundi, ou le café serait vendu. Raymond a pris dix comprimés sur la table de nuit et les a fait fondre dans le café. Firmin s\'est endormi au bord de l\'eau. Raymond n\'a eu qu\'à le pousser.' },
    { id: 'plan', culprit: 'helene', method: 'somnifere', motive: 'silence',
      story: 'Les nouvelles portes de l\'écluse étaient dangereuses. Hélène Sorbier le savait, et elle avait signé quand même. Firmin avait trouvé l\'erreur sur le plan et il allait prévenir le juge. Elle est passée le voir, comme pour s\'excuser, et elle a mis dix comprimés dans son café. Quand il a vacillé au bord du sas, elle n\'a pas tendu la main.' },
    { id: 'garde', culprit: 'helene', method: 'vannes', motive: 'vengeance',
      story: 'Hélène Sorbier avait demandé ce chantier pour une seule raison : lire les archives de l\'écluse. Le 9 août 1986, Firmin était de garde. Il avait bu, et il n\'a pas entendu Julien appeler. Cette nuit, il était en bas de l\'échelle quand elle a ouvert les vannes. Elle lui a laissé le temps de comprendre pourquoi.' },
    { id: 'aout', culprit: 'denis', method: 'passerelle', motive: 'vengeance',
      story: 'Chaque été, Denis Lavergne revenait photographier l\'écluse. Cette année, il a photographié un vieux planning, derrière une armoire. Firmin était de garde le jour où Julien s\'est noyé, et il avait menti à tout le monde. Denis a desserré deux boulons de la passerelle. Puis il a appelé Firmin depuis l\'autre rive, avec le prénom de son fils.' },
  ],
}
