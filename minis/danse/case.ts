// SPDX-License-Identifier: GPL-3.0-or-later
// ATTENTION : ce fichier contient la solution. Ne le lis pas si tu veux jouer.
// Textes écrits avec l'aide de Claude.
import type { Card, Case } from '../../engine/rules/types'

const one = (id: string, pile: Card['pile'], kind: Card['kind'], title: string, text: string, facts: Record<string, string> = {}, more: Partial<Card> = {}): Card =>
  ({ id, pile, kind, title, ...more, versions: [{ id: 'seule', text, facts: Object.entries(facts).map(([key, value]) => ({ key, value })) }] })
const by = (speaker: string): Partial<Card> => ({ speaker })

// Personne ne ment ici. Une carte « dit » peut être fausse parce que la personne se trompe.
export const danse: Case = {
  id: 'danse', version: 3, news: 'des cartes plus claires, et un carnet qui te laisse conclure.', title: 'Celle qui danse', liars: 3,
  summary: 'Une boutique de photographe qui ferme, octobre 1973',
  mini: {
    minutes: 10, people: 'témoins', level: 'facile, sans menteur', calm: true,
    hello: '« Personne n\'est mort et personne ne ment. J\'ai failli ne pas venir. »',
    role: 'Tu secondes Judith Bastiac, venue faire refaire sa photo de carte. Elle pose les questions, elle ouvre les tiroirs, et tu tries ce qui en sort.',
    rule: 'Ici, personne ne ment. Mais on peut être sincère et se tromper, surtout vingt-quatre ans après. Trouve qui danse sur la photo, ce qui a trompé tout le monde, et pourquoi elle est restée dans la vitrine.',
    questions: { qui: 'Qui danse sur la photo\u00a0?', comment: 'Qu\'est-ce qui a trompé tout le monde\u00a0?', pourquoi: 'Pourquoi n\'est-elle pas partie avec sa photo\u00a0?' },
    coach: {},
    ending: {
      erreur: '« Non. On allait donner sa photo à quelqu\'un d\'autre. Une fois, ça suffit. »',
      intuition: '« C\'est elle, je le crois aussi. Mais il faut pouvoir le lui montrer. »',
      resolue: '« Garde la monnaie, Edmond. Elle a déjà payé. »',
    },
    liar: 'Ce que les autres croyaient',
    epilogue: 'Personne n\'avait menti. Chacun avait bien regardé, et chacun avait raison sur un morceau.',
  },
  colophon: {
    credits: [{ role: 'Textes et dessins', names: [{ name: 'Kestrafell, avec l\'aide de Claude' }] }],
    making: 'Titres en Grand Hotel, texte en Atkinson Hyperlegible. Les images imitent un tirage en noir et blanc, tracé par du code. Vrai : le calendrier et le matériel de 1949. Inventé : le bal, la boutique et les gens.',
    date: 'décembre 2026',
  },
  // Une chambre noire : papier baryté, encre brune, et la lampe rouge.
  look: { paper: '#f1ece4', lead: '#211a18', soft: '#5a4d48', edge: '#857670', white: '#fffdf9', accent: '#a81f1c', style: 'tirage' },
  sound: 'tirage',
  intro: 'Le samedi 6 octobre 1973, tu accompagnes la commissaire Bastiac chez le photographe du quartier. Il ferme ce soir, pour de bon. Dans la vitrine, une photo attend depuis vingt-quatre ans : une danseuse masquée, au bal de 1949. On l\'a payée, et personne ne l\'a emportée. Le photographe voudrait la rendre avant de baisser le rideau. Trois femmes du quartier étaient à ce bal, toutes les trois en noir, et masquées. Il les a fait venir.',
  suspects: [
    { id: 'yvette', name: 'Yvette Mercadal', who: 'coiffeuse, elle était au bal', secret: 'Yvette Mercadal portait bien son ruban à droite, et la photo le montrait à droite. Elle avait toutes les raisons d\'y croire. Bastiac lui a proposé un tirage pour elle aussi. « Lequel ? » a demandé Yvette. Elle a pris celui de la vitrine. Sur celui-là, a-t-elle dit, c\'était quand même un peu elle.' },
    { id: 'rosa', name: 'Rosa Carlin', who: 'accordéoniste, elle était au bal', secret: 'Rosa Carlin a joué toute la soirée, en costume et masquée. Elle remplaçait son frère, parti au régiment. Avec les années, elle avait fini par le remettre sur l\'estrade. C\'est la seule photo d\'elle ce soir-là, et elle est floue. Elle l\'a trouvée très ressemblante.' },
    { id: 'colette', name: 'Colette Vernet', who: 'postière, elle était au bal' },
    { id: 'edmond', name: 'Edmond Faurel', who: 'photographe, il ferme boutique', secret: 'Edmond Faurel a posé le négatif dans le mauvais sens, un vendredi soir de 1949. En général, on s\'en aperçoit. Mais l\'image avait exactement l\'air de son souvenir, et son souvenir venait du viseur. Sa femme, elle, avait noté le bon poignet. Il n\'avait jamais rouvert le cahier.' },
  ],
  // Ici, la deuxième question est « Qu'est-ce qui a trompé tout le monde ? ».
  methods: [{ id: 'enveloppes', name: 'Deux enveloppes ont été échangées' }, { id: 'costumes', name: 'Deux danseuses ont échangé leurs costumes' }, { id: 'envers', name: 'La photo est tirée à l\'envers' }, { id: 'bal', name: 'La photo vient d\'un autre bal' }],
  motives: [{ id: 'oubli', name: 'Elle l\'a oubliée' }, { id: 'depart', name: 'Elle a quitté la ville' }, { id: 'cacher', name: 'Elle ne voulait pas qu\'on sache qu\'elle avait dansé' }, { id: 'autre', name: 'Elle a cru y voir une autre' }],
  cards: [
    one('photo', 1, 'constat', 'La photo de la vitrine', 'Une danseuse en noir, masquée. Sur ce tirage, son ruban clair est au poignet droit. Derrière, flou, un accordéoniste, masqué aussi. Entre deux rideaux, deux grandes lettres : IM. Au dos : « n° 112 ».'),
    one('dit-edmond', 1, 'dit', 'Souvenir', '« Dans l\'appareil, je la voyais comme je vous vois, chaque bras à sa place. Elle tournait, et j\'ai appuyé. Le lendemain, je l\'ai tirée en grand. C\'est ma plus belle photo. »', { vue: 'directe' }, by('edmond')),
    one('dit-yvette', 1, 'dit', 'Souvenir', '« Ça, c\'est le bal des Imprimeurs, en avril. Regardez derrière, on voit le début du mot : IM ! Ce soir-là, j\'étais en bleu. Donc ce n\'est pas moi. Dommage. »', { bal: 'imprimeurs' }, by('yvette')),
    one('dit-rosa', 1, 'dit', 'Souvenir', '« À l\'accordéon ? C\'est mon frère Dino. On ne voit pas grand-chose, mais c\'était toujours lui, l\'accordéon. Donc moi, à ce moment-là, je dansais. »', { accordeon: 'dino' }, by('rosa')),
    one('temoin-rosa', 1, 'dit', 'Témoignage', '« Le comité nous avait prêté trois costumes pareils. Même moi, je m\'y perdais. Il n\'y avait que le ruban : chacune l\'attachait au poignet qu\'elle voulait. »', {}, { speaker: 'rosa', sure: true }),
    one('liste', 1, 'constat', 'La liste du comité', '« Bal du 24 mars 1949. Costume noir n° 1 : Y. Mercadal. N° 2 : R. Carlin. N° 3 : C. Vernet. À rendre propres. » Les trois sont cochés : rendus le soir même.'),
    one('dit-colette', 1, 'dit', 'Souvenir', '« Mon ruban était au poignet gauche. Donc ce n\'est pas moi. Edmond m\'a ratée, ce soir-là. C\'est loin, tout ça. »', { colette: 'ratee' }, by('colette')),
    one('banderole', 2, 'constat', 'La banderole', 'Le comité prête toujours la même, roulée au fond de la salle. Vous la dépliez à deux. En lettres hautes comme le bras : « BAL DE LA MI-CARÊME ». Il n\'y a rien d\'autre dessus.', { bal: 'mi-careme', sens: 'envers' }),
    one('viseur', 2, 'constat', 'L\'appareil de 1949', 'On le tient contre le ventre et on regarde par le dessus. Tu lèves la main droite. Dans le viseur, c\'est l\'autre côté qui bouge. Bastiac essaie aussi, et rit.', { vue: 'viseur' }),
    one('tiroir', 2, 'constat', 'Le tiroir', 'Une autre enveloppe du même soir : « n° 113 ». Dedans, un couple qui danse, de dos. Celle-là non plus, personne ne l\'a emportée.'),
    one('carte-dino', 2, 'constat', 'Une carte postale', 'Rosa la garde dans l\'étui de l\'accordéon. Le tampon dit : Trèves, 24 mars 1949. « La caserne dort. Joue bien ce soir, petite sœur. Joue toute la nuit, à ma place. Dino. »', { accordeon: 'rosa' }),
    one('idee-edmond', 2, 'dit', 'Une idée', '« Payée d\'avance, et la dame n\'est jamais venue. Pas une fois ! Elle aura oublié. Ou elle est partie vivre ailleurs. Moi, je l\'ai laissée en vitrine, au cas où. »', { venue: 'non' }, by('edmond')),
    one('cahier', 2, 'constat', 'Le cahier des commandes', 'Au bal, c\'est Mme Faurel qui le tenait. « N° 112. La danseuse en noir, ruban au poignet gauche. Un tirage, payé. Elle passera samedi. »', { ruban: 'gauche' }),
    one('talon', 2, 'constat', 'Le costume n° 3', 'Les trois costumes dorment dans une malle, avec leur numéro. Dans la poche du troisième, il reste un bout de carton rose : « Photo Faurel, talon n° 112 ».', { colette: 'photographiee', danseuse: 'costume-3' }),
    one('aveu-edmond', 'aveu', 'dit', 'À la réflexion', '« C\'est vrai, dans le viseur, tout s\'inverse. On n\'y pense plus. Mais mon tirage est dans le bon sens ! Il est exactement comme ce que j\'ai vu. »', { sens: 'endroit' }, by('edmond')),
    one('aveu-yvette', 'aveu', 'dit', 'À la réflexion', '« La Mi-Carême ? Mais alors, j\'étais en noir ! Et mon ruban, je l\'avais à droite, comme elle. C\'est moi ! Vingt-quatre ans que je passe devant ! »', { ruban: 'droit', danseuse: 'yvette' }, by('yvette')),
    one('aveu-rosa', 'aveu', 'dit', 'À la réflexion', '« Dino au régiment… Alors c\'est moi, là-derrière. Mais les touches, c\'est pour la main droite. Sur la photo, elles sont sous ma main gauche. Je n\'ai jamais joué comme ça ! »', { sens: 'envers' }, by('rosa')),
    one('aveu-colette', 'aveu', 'dit', 'À la réflexion', '« Je suis venue, le samedi. J\'ai regardé la vitrine un moment. Le ruban était à droite. Je ne suis pas entrée. »', { venue: 'oui' }, by('colette')),
  ],
  contradictions: [
    { cards: ['dit-yvette', 'banderole'], type: 'linguistique', explain: 'Yvette lit le début du mot « Imprimeurs ». La banderole dit « Mi-Carême », et rien d\'autre.', opens: 'aveu-yvette' },
    { cards: ['dit-edmond', 'viseur'], type: 'spatiale', explain: 'Chaque bras à sa place, dit Edmond. Mais il la regardait dans son viseur.', opens: 'aveu-edmond' },
    { cards: ['dit-rosa', 'carte-dino'], type: 'spatiale', explain: 'Dino jouait, dit Rosa. Ce soir-là, il écrivait de sa caserne.', opens: 'aveu-rosa' },
    { cards: ['aveu-yvette', 'cahier'], type: 'spatiale', explain: 'Yvette avait son ruban à droite. Celle qui a payé la photo l\'avait à gauche.' },
    { cards: ['aveu-yvette', 'talon'], type: 'spatiale', explain: 'Le talon de la photo est dans le costume n° 3. Yvette portait le n° 1.' },
    { cards: ['dit-colette', 'talon'], type: 'spatiale', explain: 'Ratée, dit Colette. Pourtant, il y a un talon de photo dans la poche du n° 3.', opens: 'aveu-colette', proves: 'qui' },
    { cards: ['aveu-edmond', 'aveu-rosa'], type: 'spatiale', explain: 'Dans le bon sens, dit Edmond. Rosa ne s\'y reconnaît pas.', proves: 'comment' },
    { cards: ['aveu-edmond', 'banderole'], type: 'linguistique', explain: 'Dans le bon sens, dit Edmond. La banderole dit MI. Sur son tirage, on lit IM.', proves: 'comment' },
    { cards: ['idee-edmond', 'aveu-colette'], type: 'motif', explain: 'Pas une fois, croit Edmond. Elle est venue le samedi, comme prévu.', proves: 'pourquoi' },
  ],
  replies: [
    { cards: ['photo', 'dit-colette'], text: '« Droite ici, gauche là. Garde les deux en tête. Pour l\'instant, je ne sais pas laquelle croire. »', free: true },
    { cards: ['photo', 'cahier'], text: '« Oui, ça ne colle pas. Mais ni l\'une ni l\'autre ne parle. Cherche qui s\'y est trompé. »', free: true },
    { cards: ['photo', 'banderole'], text: '« Tu as l\'œil. Il faut maintenant quelqu\'un qui ait mal lu, ou mal regardé. »', free: true },
    { cards: ['viseur', 'aveu-edmond'], text: '« Tu chauffes. Il a vu quelque chose, et son tirage y ressemble. Prouve-moi que le tirage a tort. »', free: true },
    { cards: ['cahier', 'aveu-edmond'], text: '« Peut-être. Ou alors ce n\'est pas la même danseuse. Il me faut une preuve qui ne dépende pas d\'elle. »', free: true },
    { cards: ['cahier', 'dit-colette'], text: '« À gauche, oui. Son « donc » ne tient plus. Mais elles étaient trois à choisir leur poignet. »', free: true },
    { cards: ['liste', 'dit-yvette'], text: '« En noir en mars, en bleu en avril. Elle a pu aller aux deux. De quel bal vient la photo ? »', free: true },
    { cards: ['banderole', 'dit-edmond'], text: '« Là, il parle de ce qu\'il a vu, pas de son tirage. Commence par ses yeux. »', free: true },
    { cards: ['banderole', 'aveu-yvette'], text: '« Tu vas plus vite qu\'elle. Le bal est le bon. Reste à savoir si le ruban est le sien. »', free: true },
    { cards: ['aveu-rosa', 'aveu-yvette'], text: '« Bien vu. Si l\'une a raison, le « comme elle » de l\'autre ne vaut plus rien. Trouve de quoi trancher. »', free: true },
    { cards: ['liste', 'talon'], text: '« Ça donne un nom, oui. Maintenant, reprends ce que cette personne nous a dit. »', free: true },
    { cards: ['photo', 'aveu-rosa'], text: '« Elle a raison, ça cloche. Mais une photo ne se trompe pas toute seule. Qui jure qu\'elle est bonne ? »', free: true },
    { cards: ['banderole', 'aveu-rosa'], text: '« Deux choses qui clochent pareil. Il te manque celui qui dit que tout va bien. »', free: true },
    { cards: ['photo', 'viseur'], text: '« Le viseur retourne ce qu\'on regarde, pas ce qu\'on photographie. Quelqu\'un a confondu les deux. »', free: true },
    { cards: ['idee-edmond', 'cahier'], text: '« Elle devait passer. Rien ne dit encore qu\'elle l\'a fait. »', free: true },
    { cards: ['tiroir', 'cahier'], text: '« Une danseuse d\'un côté, un couple de l\'autre. Chacun est dans son enveloppe. »', free: true },
    { cards: ['liste', 'dit-rosa'], text: '« Elle avait un costume. Ça ne dit pas ce qu\'elle faisait dedans. »', free: true },
  ],
  intrigues: [{ id: 'envers', culprit: 'colette', method: 'envers', motive: 'autre', liars: ['yvette', 'rosa', 'edmond'],
    story: 'C\'était elle. Le 24 mars 1949, Colette Vernet a dansé seule au milieu de la salle, son ruban au poignet gauche. Elle a payé sa photo d\'avance, et rendu le costume avec le talon dedans. Le vendredi, Edmond a posé le négatif à l\'envers. Le samedi, elle est venue. Dans la vitrine, une danseuse magnifique portait le ruban à droite. Colette a pensé qu\'il avait photographié l\'autre, et qu\'il avait eu raison. Elle est rentrée chez elle. Pendant vingt-quatre ans, en allant à la poste, elle a changé de trottoir. Ce soir, Edmond a rallumé la lampe rouge et retourné le négatif. Vous avez attendu tous ensemble, sans parler, que l\'image monte dans le bac. Le ruban est venu le premier, à gauche. Colette a regardé longtemps. Puis elle a dit : « Elle dansait bien. » Et Bastiac : « Oui. Vous dansiez bien. »' }],
}
