// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient la solution. Ne le lis pas si tu veux jouer.
// Textes écrits avec l'aide de Claude.
import type { Card, Case } from '../../engine/rules/types'

/** Une carte d'une mini-affaire n'a qu'un texte. Ses faits s'écrivent « clé: valeur ». */
const one = (id: string, pile: Card['pile'], kind: Card['kind'], title: string, text: string, facts: Record<string, string> = {}, more: Partial<Card> = {}): Card =>
  ({ id, pile, kind, title, ...more, versions: [{ id: 'seule', text, facts: Object.entries(facts).map(([key, value]) => ({ key, value })) }] })
const by = (speaker: string): Partial<Card> => ({ speaker })

export const galette: Case = {
  id: 'galette', version: 1, title: 'La part du pauvre', liars: 1,
  summary: 'Un immeuble, un soir de galette, janvier 1979',
  mini: {
    minutes: 3,
    hello: '« Personne n\'est mort. Mais quelqu\'un me ment, et chez moi. »',
    role: 'Tu secondes Judith Bastiac. Ce soir, tu es à sa table. Elle interroge ses voisins, et tu tries ce qui en sort.',
    rule: 'Des trois voisins, un seul dit toute la vérité. Un autre ment pour une raison qui ne regarde que lui. Le dernier a pris la part. Trouve qui, et pourquoi.',
    coach: {
      'dit-marius': 'Bord en pointillé : on te le dit, c\'est peut-être faux. Glisse la carte vers la droite, pour la garder au tableau.',
      'temoin-marius': 'Bord plein : c\'est toujours vrai. Cette carte en contredit une du tableau ? Glisse-la vers le haut, puis touche l\'autre.',
      'aveu-marius': 'Il change de version. La nouvelle peut être vraie ou fausse. À droite, tu la gardes. À gauche, tu la ranges.',
      'dit-agathe': 'À toi de jouer. Garde ce qui pourrait servir. Une confrontation fausse coûte 3 points.',
    },
    ending: {
      erreur: '« Ce n\'est pas la bonne personne. Présente tes excuses, et reprends un café. »',
      intuition: '« C\'est juste. Mais tu as deviné, et je déteste ça. »',
      resolue: '« Je n\'ai rien vu, et toi non plus. Descends-lui donc du café. »',
    },
    liar: 'Son petit secret',
  },
  colophon: {
    credits: [{ role: 'Textes et dessins', names: [{ name: 'Kestrafell, avec l\'aide de Claude' }] }],
    making: 'Titres en Caprasimo, texte en Atkinson Hyperlegible. Les images imitent le papier découpé, couche sur couche. Elles sont découpées par du code.',
    date: 'décembre 2026',
  },
  // Du papier découpé, un soir d'hiver : bleu de neige, bleu de nuit, rouge de couronne.
  look: { paper: '#dde8f1', lead: '#15233f', soft: '#3f5270', edge: '#5d7390', white: '#fdfcf7', accent: '#a5301c', style: 'papier' },
  intro: 'Le 6 janvier 1979, tu tires les rois chez la commissaire Bastiac, avec trois de ses voisins. Dans la cuisine, sous une cloche, elle a laissé la part du pauvre : celle qu\'on garde pour qui viendrait frapper. Vers neuf heures, avant le café, chacun s\'éclipse un quart d\'heure. Au retour, la cloche est posée à côté. La part a disparu, et son assiette aussi.',
  suspects: [
    { id: 'marius', name: 'Marius Tessier', who: 'retraité, au deuxième', secret: 'Marius Tessier postait une lettre à son frère Émile. Ils ne se parlaient plus depuis douze ans. Il l\'avait recommencée trois fois. Il n\'a pas osé le dire à table, alors il a parlé de son journal.' },
    { id: 'agathe', name: 'Agathe Rolin', who: 'étudiante, au cinquième' },
    { id: 'odette', name: 'Odette Dutertre', who: 'gardienne de l\'immeuble' },
  ],
  methods: [],
  motives: [{ id: 'gourmandise', name: 'Pour la manger en cachette' }, { id: 'feve', name: 'Pour avoir la fève' }, { id: 'don', name: 'Pour la donner à quelqu\'un' }],
  // Dans l'ordre où elles arrivent : rien n'est mélangé, les premières apprennent les gestes.
  cards: [
    one('dit-marius', 1, 'dit', 'Déclaration', '« Le docteur m\'interdit la galette. Ça m\'a rendu triste. À neuf heures, j\'ai lu mon journal au salon. Je n\'ai pas quitté le fauteuil. »', { marius: 'fauteuil' }, by('marius')),
    one('temoin-marius', 1, 'dit', 'Témoignage', '« À neuf heures cinq, j\'ai traversé le salon. Le fauteuil était vide. Le journal de Marius était encore dans sa bande. »', { marius: 'sorti' }, { speaker: 'agathe', sure: true }),
    one('dit-agathe', 1, 'dit', 'Déclaration', '« J\'ai fait la vaisselle. La part était encore sous sa cloche. Ensuite, je suis montée au cinquième chercher ma guitare. »', {}, by('agathe')),
    one('dit-odette', 1, 'dit', 'Déclaration', '« Moi, je travaille, même le soir des rois. À neuf heures, j\'ai sorti les six poubelles sur le trottoir, une par une. »', { poubelles: 'trottoir' }, by('odette')),
    one('assiettes', 1, 'constat', 'Le service à fleurs', 'Tu ouvres le buffet de Bastiac. Le service compte six assiettes à fleurs. Tu en trouves cinq, propres et sèches.'),
    one('dit-feve', 1, 'dit', 'Une idée', '« Réfléchissez. Personne n\'a trouvé la fève, ce soir. Elle était donc dans la part. Une fève en argent, cela se revend ! »', { feve: 'part' }, by('marius')),
    one('cahier', 1, 'dit', 'Le cahier de la loge', 'La page du jour : « Caves et chaufferie vérifiées. Personne. Le syndic l\'a redit : si quelqu\'un dort en bas, je perds ma place. »', { sousSol: 'vide' }),
    one('poubelles', 2, 'constat', 'La cour', 'Six poubelles, alignées contre le mur du fond. Tu soulèves un couvercle, puis un autre. Elles sont pleines.', { poubelles: 'cour' }),
    one('boite', 2, 'constat', 'La boîte aux lettres', 'Au coin de la rue. Une enveloppe trop épaisse dépasse de la fente. Au dos : « M. Tessier, deuxième étage ». L\'encre a bavé, elle est fraîche.', { marius: 'sorti' }),
    one('feve', 2, 'constat', 'La serviette de Bastiac', 'Elle la déplie devant toi. La fève est dedans. C\'est elle qui l\'a eue. Elle n\'a rien dit : elle déteste porter la couronne.', { feve: 'bastiac' }),
    one('chaufferie', 2, 'constat', 'La chaufferie', 'Au sous-sol, derrière la chaudière. Un lit de camp, une couverture encore tiède. Par terre, une assiette à fleurs et des miettes.', { sousSol: 'habite' }),
    one('aveu-marius', 'aveu', 'dit', 'Nouvelle version', '« Bon, j\'ai bougé. Je suis descendu au coin de la rue, jusqu\'à la boîte aux lettres. À qui j\'écris, cela me regarde. »', {}, by('marius')),
    one('aveu-odette', 'aveu', 'dit', 'Nouvelle version', '« Les poubelles, il faisait trop froid. Je suis allée me chauffer les mains à la chaudière. Il n\'y avait personne, en bas. »', { sousSol: 'vide' }, by('odette')),
  ],
  contradictions: [
    { cards: ['dit-marius', 'temoin-marius'], type: 'spatiale', explain: 'Marius dit qu\'il n\'a pas quitté le fauteuil. Agathe l\'a vu vide.', opens: 'aveu-marius' },
    { cards: ['dit-marius', 'boite'], type: 'spatiale', explain: 'Pendant ce temps, Marius postait une lettre au coin de la rue. Il n\'était pas dans son fauteuil.', clears: 'marius' },
    { cards: ['dit-odette', 'poubelles'], type: 'spatiale', explain: 'Les six poubelles sont pleines, dans la cour. Odette n\'a rien sorti.', opens: 'aveu-odette' },
    { cards: ['dit-feve', 'feve'], type: 'spatiale', explain: 'Marius se trompe, il ne ment pas. La fève était dans la part de Bastiac. Personne n\'a pris l\'autre pour elle.' },
    { cards: ['aveu-odette', 'chaufferie'], type: 'spatiale', explain: 'La couverture est tiède, et l\'assiette de la part est là. Odette savait que quelqu\'un vivait en bas.', proves: 'qui' },
    { cards: ['cahier', 'chaufferie'], type: 'motif', explain: 'Le cahier dit qu\'il n\'y a personne. Quelqu\'un dort pourtant en bas, et la part était pour lui.', proves: 'pourquoi' },
  ],
  intrigues: [{ id: 'paul', culprit: 'odette', method: '', motive: 'don', liars: ['marius'],
    story: 'Depuis Noël, Odette Dutertre cache un homme derrière la chaudière. Il s\'appelle Paul. Il a perdu son travail, puis sa chambre. Si le syndic l\'apprend, elle perd sa loge. À neuf heures, elle a pris la part et l\'assiette, et elle est descendue. Elle comptait rapporter l\'assiette avant le café. On garde toujours une part pour le pauvre qui viendrait frapper. Cette année, il était déjà là.' }],
}
