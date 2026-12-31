# Écrire une enquête

## La forme est libre

- **Pas forcément un meurtre.** Un vol, une lettre anonyme, un objet disparu, un malentendu, un secret de famille : tout ce qui se déduit convient.
- **Pas forcément des menteurs.** Tout le monde peut mentir, quelques-uns, ou personne. Quelqu'un peut se tromper de bonne foi, mal lire une heure, ou répéter ce qu'on lui a dit.
- **Pas forcément un coupable.** « Qui ? » peut vouloir dire « qui a raison ? » ou « qui a écrit cette lettre ? ». Chaque enquête écrit ses questions. « Comment ? » et « Pourquoi ? » se retirent.

Dans le fichier de l'enquête, `words` contient ses propres mots : ce que dit Bastiac, la règle, les questions, la fin. `calm: true` remplace « Accuser » par « Conclure ». Sans `words`, le jeu parle d'un meurtre et de menteurs.

`liars` compte les autres personnes qui disent faux, par mensonge ou par erreur. Si personne ne ment, fais se tromper plusieurs personnes : quand une seule se contredit, elle se désigne toute seule, et le contrôle le refuse.

Ce qui ne change pas : la réponse à « Qui ? » est une des personnes présentées, et chaque réponse se prouve par deux cartes qui se contredisent.

## Ce qu'on refuse

- Un enfant mort, disparu ou maltraité. Même dans le passé d'un personnage, même en une ligne.
- Les violences sexuelles, la torture, la haine contre un groupe de gens.
- Un récit qui excuse ou admire un acte répréhensible, ou qui explique comment le commettre.

Un crime de roman reste permis : le jeu cherche ce qui s'est passé, il ne le montre pas et ne le fait jamais commettre au joueur.

Aucun programme ne vérifie ces limites. Les relecteurs les regardent en premier, avant la logique et le style.

## Le reste

Le contenu doit être original, voir `LICENSING.md`. `npm test` contrôle la logique sur toutes les parties.
