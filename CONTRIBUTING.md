# Carnet des auteurs

Ce carnet suit le jeu. Chaque règle décidée et chaque leçon apprise en écrivant y entre, sans dévoiler aucune solution. Tu en as appris une ? Ajoute-la dans le même envoi que ton enquête.

## La forme est libre

- **Pas forcément un meurtre.** Un vol, une lettre anonyme, un objet disparu, un malentendu, un secret de famille : tout ce qui se déduit convient.
- **Pas forcément des menteurs.** Tout le monde peut mentir, quelques-uns, ou personne. Quelqu'un peut se tromper de bonne foi, mal lire une heure, ou répéter ce qu'on lui a dit.
- **Pas forcément un coupable.** « Qui ? » peut vouloir dire « qui a raison ? » ou « qui a écrit cette lettre ? ». Chaque enquête écrit ses questions. « Comment ? » et « Pourquoi ? » se retirent.

Dans le fichier de l'enquête, `words` contient ses propres mots : ce que dit Bastiac, la règle, les questions, la fin. `calm: true` remplace « Accuser » par « Conclure ». Sans `words`, le jeu parle d'un meurtre et de menteurs.

`liars` compte les autres personnes qui disent faux, par mensonge ou par erreur. Si personne ne ment, fais se tromper plusieurs personnes : quand une seule se contredit, elle se désigne toute seule, et le contrôle le refuse.

Ce qui ne change pas : la réponse à « Qui ? » est une des personnes présentées, et chaque réponse se prouve par deux cartes qui se contredisent.

## Quand un joueur a une bonne idée trop tôt

- Fais jouer ton enquête, et note chaque paire refusée. Si le raisonnement se tient, accepte la paire ou écris une réponse gratuite dans `replies` (`free: true`).
- Une réponse à un refus dit ce qui manque. Une moquerie seule n'apprend rien.
- Une preuve ne doit pas dépendre d'une seule tournure qu'on peut lire de deux façons.
- `explain` montre ce qui coince, et s'arrête là. Le dernier pas revient au joueur.
- Annonce la difficulté dans `level`. Une affaire facile et émouvante vaut mieux qu'une affaire durcie de force.
- Un indice qui répète le précédent fait trouver trop tôt. Une fausse piste arrive tant qu'elle peut encore tromper.

## Ce qu'on refuse

- Un enfant mort, disparu ou maltraité. Même dans le passé d'un personnage, même en une ligne.
- Les violences sexuelles, la torture, la haine contre un groupe de gens.
- Un récit qui excuse ou admire un acte répréhensible, ou qui explique comment le commettre.

Un crime de roman reste permis : le jeu cherche ce qui s'est passé, il ne le montre pas et ne le fait jamais commettre au joueur.

Aucun programme ne vérifie ces limites. Les relecteurs les regardent en premier, avant la logique et le style.

## Commencer petit

Une petite affaire est le meilleur premier essai : quatre personnes, une quinzaine de cartes, une seule solution, dix minutes. Elle tient dans `minis/<id>/case.ts`. `minis/danse/` sert d'exemple pour une affaire où personne ne ment. **Joue avant de l'ouvrir.**

1. Écris la solution en trois phrases, puis ce que chacun croit, et pourquoi il le croit.
2. Donne à chaque erreur une carte qui la contredit. Ce sont tes paires.
3. Écris les cartes. Ensuite seulement, l'introduction et la fin.
4. Ajoute l'identifiant dans `cases/catalogue.json` et à la fin de `COUNTED` (`engine/rules/plays.ts`), puis lance `npm run editions` et `npm test`.
5. Fais jouer quelqu'un qui ne connaît pas l'histoire. Note où il hésite, sans l'aider.

## Les indices

- **Chaque question se prouve.** Une paire porte `proves`. Deux chemins vers la même preuve, c'est permis dans une petite affaire, et souvent plus juste. Dans une grande enquête, le contrôle en veut une seule.
- **Pense à toutes les paires raisonnables.** Si un joueur attentif voit une contradiction, elle doit compter. Si son idée est bonne mais ne prouve rien, écris une réponse dans `replies`, avec `free: true` pour ne pas la faire payer.
- **Deux cartes toujours vraies ne se contredisent jamais.** Il faut quelqu'un qui dise faux.
- **Une carte vraie peut tromper.** Un reçu, une heure, une phrase entendue à moitié : c'est ce qu'on en déduit qui est faux.
- **Les fausses réponses doivent tenter.** Chacune mérite au moins une carte qui la rend possible, et une autre qui l'écarte.
- **La liste des réponses ne souffle rien.** Même longueur, même ton, et aucune qui ressemble plus que les autres aux cartes.
- **Pas deux fois le même tour.** Regarde ce que font les autres affaires avant de choisir ton mécanisme.
- **Une règle de physique se calcule.** Une heure décalée, une couleur sous une lampe : écris la règle une fois dans le code, et laisse-la choisir les mots des cartes. Un essai relit ensuite les cartes comme un joueur.
- **Une couleur s'écrit toujours en toutes lettres.** Personne ne doit avoir besoin de la voir.
- **Dis qui d'autre est là.** Si une carte montre un inconnu, l'introduction explique d'où il vient. Sinon, le joueur cherche lequel des suspects c'est. Rappelle-le sur la carte elle-même : tout le monde ne relit pas l'introduction.
- **Chaque carte doit pouvoir servir jusqu'au bout.** Si les dernières cartes ne font que confirmer, retire-en, ou garde un vrai doute. Un même papier peut servir à deux questions.
- **Le mobile se prépare.** Dès la première déclaration, chacun laisse voir ce qui compte pour lui, coupable ou non.
- **Ferme ce que tu ouvres.** Un objet remarquable sur une carte a une explication à la fin, même petite.
- **Un moment précis par carte.** « Au milieu du morceau » et « quand le disque a sauté » sont deux instants : écris-le, sinon un témoin semble être à deux endroits.
- **Six places au tableau.** On doit pouvoir tout trouver sans payer.

## Quand personne ne ment

- Écris-le dans la règle. Le joueur cherche alors une erreur, et cela change sa façon de lire.
- Chaque erreur a une bonne raison : un souvenir, un angle, un mot mal lu. « Il a oublié » ne suffit pas.
- Une erreur corrigée peut en ouvrir une autre. La deuxième version d'une personne sincère peut être fausse aussi.
- La personne cherchée se trompe comme les autres. Sinon elle se désigne.
- `calm: true` met « Conclure » à la place de « Accuser ». Évite « avouer », « alibi » et « coupable ».
- La fin répare quelque chose. Sans punition, c'est elle qui récompense le joueur.

## Les textes

- 200 caractères au plus par carte, 80 pour le résumé, 300 pour la fabrication dans le colophon.
- L'introduction dit où l'on est, quand, ce qui s'est passé, et ce que le joueur fait là. Elle se comprend sans connaître les autres affaires.
- Chaque personne se présente en quelques mots sous son nom, sans indice.
- Chacun a sa voix. Cache les noms : on doit encore savoir qui parle.
- Vérifie les dates, les objets et les lois. Le colophon dit ce qui est vrai et ce qui est inventé. Il se lit avant de jouer : il ne doit donner aucun indice.
- Aucun personnage ne porte le nom d'un personnage d'une autre affaire.

## Les images

- Chaque affaire a son allure : une technique, des couleurs, une police libre. Bastiac peut changer d'âge, de coiffure et d'époque. Elle reste une femme.
- Il faut une couverture et un portrait par personne. Même cadre et même lumière pour tous : aucun visage ne doit accuser.
- La couverture ne donne pas la solution. Elle peut montrer un indice, s'il est aussi sur une carte.

## Quand un joueur rapporte un problème

Son message donne l'affaire, l'édition et la carte. Un texte pas clair se corrige sans rien changer d'autre. Un indice faux ou injuste demande une nouvelle édition, voir `README.md`. Si la leçon sert aux autres, note-la ici.

## Les sons

- Cinq bruits courts, les mêmes moments partout : ranger, épingler, trouver, se tromper, finir. Seule la matière change.
- Choisis une matière dans `engine/ui/noises.ts` et écris son nom dans `sound`, ou ajoutes-en une. Sans `sound`, l'affaire reste muette, et c'est permis.
- Le son est coupé au départ. Il ne donne jamais d'indice : on doit pouvoir tout jouer sans entendre.
- Pas de musique, pas de voix, et aucun enregistrement pris ailleurs.

## Avant d'envoyer

- Le contenu est original, voir `LICENSING.md`. Cherche ton titre, tes noms et ton idée centrale sur le web.
- `npm test` contrôle la logique sur toutes les parties. Il ne dit pas si l'affaire est juste, claire ou émouvante : pour cela, il faut des joueurs.

## Envoyer ton enquête

1. Copie le dépôt (« Fork »), et écris dans ta copie.
2. Lance `npm run check` et `npm test`. Le contrôle explique en français ce qui ne va pas.
3. Signe tes envois : `git commit -s`. Cette ligne dit que le travail est de toi, ou que tu as le droit de le donner sous la licence du jeu. C'est le [DCO](https://developercertificate.org/), sans contrat ni papier.
4. Ouvre une « pull request ». Ne dévoile pas la solution dans son titre : beaucoup de relecteurs veulent jouer d'abord.

Une simple idée suffit aussi : un fichier texte dans `ideas/`.
