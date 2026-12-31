# Bastiac : document de conception

30 décembre 2026. Statut : validé le 30 décembre 2026, puis corrigé le même jour. La section 12 liste les corrections.

Les choix marqués **(proposé)** ne viennent pas du dossier de départ. Ils ont été validés avec le reste.

## 1. Intention

Bastiac est une série d'enquêtes pour téléphone, en français d'abord. On lit des cartes, on les trie d'un geste, on oppose celles qui se contredisent, puis on dit qui, comment et pourquoi. Une partie dure 10 à 15 minutes.

Chaque enquête a son lieu, ses suspects et plusieurs coupables possibles. Le moteur est commun. Une enquête est un dossier de données, sans code, que d'autres auteurs peuvent écrire.

**Objectifs**
- Une première enquête qu'on a envie de rejouer.
- Une deuxième enquête ajoutée sans toucher au moteur.
- Un format qu'un auteur non développeur peut remplir, avec un linter qui explique ses erreurs en français.

**Hors du projet**
- Compte, serveur, publicité, statistiques de partie.
- Code dans une enquête.
- Textes ou solutions générés pendant la partie.

**Échec si**
- essayer toutes les paires marche mieux que réfléchir ;
- une solution paraît injuste une fois expliquée ;
- un habitué reconnaît le coupable à une seule carte ;
- la deuxième enquête exige de changer le moteur.

## 2. Approches étudiées

| | Principe | Pour | Contre |
|---|---|---|---|
| A | Vérités écrites entièrement à la main | Indices très fins | Presque une affaire à écrire par coupable |
| B | Qui, comment, pourquoi tirés séparément | Des centaines de parties | Mobiles interchangeables, plus de roman d'énigme |
| **C** | Vérités courtes écrites, secrets des innocents tirés au sort | Histoires cohérentes, cartes partagées, parties vérifiables | Format plus exigeant pour l'auteur |

**Retenu : C.** Plusieurs coupables et une série d'enquêtes ont été demandés. C est l'option qui tient les deux sans multiplier l'écriture.

Côté technique, le web est retenu contre Godot et Flutter. Les jeux Kestrafell sont déjà en web, et `kestrafell/jai-plus-de-batterie`, sous GPL-3.0-or-later, apporte une base TypeScript, Vite et tests.

## 3. La série

- L'accueil est une bibliothèque. Chaque enquête y a sa couverture, même quand il n'y en a qu'une.
- Au premier lancement, l'étagère est vide : une place libre sur la planche mène au catalogue, où chacun choisit.
- Une couverture ouvre la page de l'enquête : résumé, durée, avertissements de contenu, contributeurs et bouton pour jouer.
- Chaque enquête a ses propres intrigues, qu'aucune autre ne reprend. Une **intrigue** est une vérité complète : un coupable, une méthode, un mobile et le récit qui les relie.
- Un contributeur externe peut proposer une enquête entière, ou une nouvelle intrigue pour une enquête existante : un trio inédit et son récit, avec les cartes déjà écrites. (proposé)
- Les contributeurs sont crédités par rôle : auteur, illustrateur, traducteur, relecteur. La page de l'enquête les cite tous. Qui a écrit quelle intrigue n'apparaît qu'à l'écran final, pour ne rien dévoiler. (proposé)
- Toutes les enquêtes sont ouvertes. Un ordre est conseillé, jamais imposé. (proposé)
- **Chaque enquête a son identité visuelle** : sa technique de dessin, sa couverture, ses couleurs, ses polices et sa mise en page (`look`). Changer de couleur ne suffit pas : posées sur l'étagère, deux enquêtes doivent avoir l'air de deux livres différents. « Le manoir » est un carnet au crayon, « Le bief » un poche policier des années 90, « L'heure de trop » une affiche de voyage des années 30. Un test vérifie que le texte reste lisible. L'étagère garde les couleurs du jeu.
- **Chaque enquête finit par un colophon**, en bas de sa page : qui l'a faite, rôle par rôle, les polices, la technique des images, l'édition et sa date, la licence. Il ne dévoile rien. Le linter refuse une enquête sans colophon.
- L'allure de Bastiac peut changer d'une enquête à l'autre (images `bastiac` et `bastiac-sourire` de l'enquête), **tant qu'elle reste une femme**. Sa voix, elle, ne change pas. Elle peut aussi changer d'époque et de métier : en 1937, elle est de passage dans une gare suisse, et le chef de gare vient la chercher.
- La commissaire **Judith Bastiac** revient dans chaque enquête. Le joueur est son adjoint ou son adjointe, et le jeu lui dit « tu » sans jamais préciser son genre. L'introduction de chaque enquête dit où il ou elle se trouve dans l'histoire.
- Bastiac parle peu : une phrase au début, une au verdict, une remarque sèche quand une confrontation est fausse. **Elle ne donne jamais d'indice.** Ses remarques sont tirées sans regarder la solution. Les auteurs reçoivent une fiche du personnage, pour que sa voix reste la même.
- **La forme d'une enquête est libre** : pas forcément un meurtre, ni des menteurs, ni un coupable. Ses mots à elle sont dans `words`. Aucun enfant victime, même dans le passé d'un personnage. Les limites sont dans `CONTRIBUTING.md`.
- Aucune histoire ne relie les enquêtes. On peut en ajouter ou en retirer une sans casser les autres.
- Une enquête compte 4 à 6 suspects, plus la victime. **Chaque suspect est coupable dans au moins une intrigue.** Sinon, un habitué saurait qui est toujours innocent.

**Première saison (proposée).** Chaque enquête retire une certitude apprise dans la précédente.

| Enquête | Lieu | La certitude retirée |
|---|---|---|
| 1 | Un manoir isolé | « Celui qui ment est coupable. » Ici, des innocents mentent aussi |
| 2 | Un canal, « Le bief » (dossier `cases/ecluse`) | « Celui qui ment deux fois est coupable. » Ici, des innocents mentent deux fois, pour protéger quelqu'un |
| 3 | Un train de nuit bloqué à Vallorbe, gare frontière suisse, en mars 1937, « L'heure de trop » (dossier `cases/levant`) | « Une heure est une heure. » À la frontière, la gare avance d'une heure sur le train, et chaque montre a la sienne |
| 4 | Une jeune entreprise en 2031, « Indice de confiance » (dossier `cases/clarte`) | « Une machine sûre d'elle a raison. » Clarté croit ce qu'on lui donne, et elle est toujours sûre à 97 %. Il faut regarder d'où vient le chiffre |
| 4 | Une île | « Un témoin sincère a raison. » Ici, un témoin se trompe de bonne foi |

Les enquêtes 1 à 3 sont écrites. La dernière sert à vérifier que le format suffit.

## 4. Une partie

### Les cartes

Une carte porte un texte de 200 signes au plus et, parfois, un détail en dessous, toujours visible. C'est au joueur de le remarquer. Il y a deux sortes de cartes :

- **Ce que quelqu'un dit ou écrit** (déclaration, aveu, lettre, registre) **peut être faux.** Bord en pointillé.
- **Ce que l'enquêteur constate** (objet, trace, événement) **est toujours vrai**, et un témoignage aussi. Bord plein.

Cette règle est affichée au début, et chaque carte montre sa sorte.

La pile compte 27 cartes, en deux temps : 14, puis 13 quand la première pile est triée. Trois aveux s'ajoutent si on les provoque.

### Les gestes

| Geste | Effet | Coût |
|---|---|---|
| Droite | Épingler au tableau, 6 places. S'il est plein, on choisit la carte qui part aux archives | 0 |
| Gauche | Archiver. La carte reste lisible. Marche aussi sur une carte épinglée | 0 |
| Bas | Plus tard : la carte revient après toutes les autres, trois fois par partie | 0 |
| Haut | Confronter à une carte épinglée | 3 si rien ne se contredit |

- Une carte dont toutes les contradictions sont trouvées part seule aux archives, sans coût. Une déclaration que son auteur a remplacée aussi.
- Toute contradiction réelle entre deux textes doit être acceptée. Deux preuves peuvent faire tomber la même déclaration : si la preuve dit où était la personne (`clears`), il n'y a pas de nouvelle version.
- La toute première partie commence par un essai guidé de deux cartes, qu'on peut passer.
- Chaque suspect a, dans sa déclaration, un lien visible avec au moins un mobile, qu'il soit coupable ou non.
- Remettre une carte archivée au tableau est gratuit la première fois, puis coûte 1 point : au début, rien ne dit ce qui servira. On peut toujours la relire gratuitement.
- On peut aussi confronter deux cartes déjà épinglées, au même prix.
- Une confrontation déjà tentée est refusée, sans coût.
- Après une confrontation, la carte du dessus reste à trier.
- Chaque geste a un bouton et une touche de clavier.
- Le tableau a la matière de l'enquête : page de carnet, panneau de liège, tablette de wagon. Aucun fil ne relie les cartes : une paire trouvée quitte le tableau, et un fil restant serait un indice.

### La crédibilité

Elle part de 9. Une confrontation fausse coûte 3, une carte reprise aux archives coûte 1, sauf la première. À zéro, l'enquête s'arrête et il faut accuser.

Ces valeurs viennent de joueurs simulés, sur les vraies règles et les 36 parties. Le joueur « sans juger » oppose toutes les cartes qui parlent du même sujet.

| Départ, erreur, reprise | Sans juger | Moyen | Attentif | Très attentif |
|---|---|---|---|---|
| 8, 3, 1 | 1 % | 7 % | 45 % | 80 % |
| **9, 3, 1** | **1 %** | **9 %** | **49 %** | **83 %** |
| 7, 3, 1 | 0 % | 5 % | 36 % | 72 % |

Les chiffres donnent la part d'affaires résolues avec toutes les preuves. Moyen : voit 60 % des contradictions, en imagine dans 20 % des autres paires. Attentif : 85 % et 8 %. Très attentif : 95 % et 3 %. Chacun croit aussi voir, de temps en temps, une contradiction entre deux cartes sans rapport : à peu près une fois par partie, une fois toutes les deux parties, une fois toutes les huit parties. Ces taux sont des suppositions. Le prototype dira si de vrais joueurs trouvent cela trop dur.

### Le carnet

Il garde chaque contradiction trouvée, avec son type : chronologique, spatiale ou physique, linguistique ou cognitive, motif ou écran de fumée. Le type a un nom et un signe, jamais une couleur seule. Le carnet ne dit pas ce qu'elle prouve.

### Le cœur de la déduction (proposé)

**Qui, en deux temps**

1. La déclaration d'un suspect se heurte à un constat. Il a menti.
2. La confrontation ouvre son **aveu** : « D'accord. J'étais dans la bibliothèque. »
3. Chez un innocent, l'aveu tient. Chez le coupable, il se heurte à un deuxième constat.

L'aveu a le même texte dans les deux cas. Dans chaque partie, trois suspects mentent : le coupable et deux innocents. Le mensonge ne désigne donc personne.

**Comment et pourquoi**

Pour chaque méthode et chaque mobile proposés, une carte écrite affirme quelque chose et un constat lui répond. Exemple : le registre dit qu'aucun flacon n'a quitté la pharmacie. Le constat montre une étagère complète, ou une place vide. Dans une partie, une seule méthode et un seul mobile donnent une contradiction.

Ces écrits ne nomment jamais un suspect. Chaque méthode et chaque mobile vaut pour au moins deux coupables.

**Pour cinq suspects, trois méthodes et trois mobiles**

| Cartes | Par partie | Textes à écrire |
|---|---|---|
| Déclarations, une par suspect (elles le présentent aussi) | 5 | 5 |
| Constats sur ces déclarations | 5 | 10 |
| Aveux | 3 | 5 |
| Constats sur ces aveux | 5 | 10 |
| Écrits sur les méthodes et les mobiles | 6 | 6 |
| Constats sur ces écrits | 6 | 12 |
| **Total** | **30** | **48** |

Une énumération de toutes les parties a confirmé que cette structure respecte les règles du linter décrites plus bas. Elle ne dit rien de la qualité des indices, ni du plaisir de jeu.

### Partager

L'étagère, une idée et un résultat se partagent en message (WhatsApp, courriel, texte à copier) ou en image à garder, pour Instagram ou Facebook. Chaque message finit par l'adresse du site. Le menu du téléphone s'y ajoute. Il peut exister et refuser de s'ouvrir : le jeu montre alors les autres chemins. L'image est dessinée sur l'appareil. Aucun outil des réseaux sociaux n'est chargé dans le jeu. Un résultat partagé ne dit jamais la solution. Le code personnel ne se partage pas ainsi.

### Une enquête se suffit à elle-même

On peut ouvrir la série par n'importe quelle enquête. Sa page explique donc tout : le lieu, le rôle du joueur, les suspects, les gestes, ce qui peut mentir, et sa règle propre. Aucun texte ne compare avec une autre enquête, ne la cite, ni ne suppose qu'on y a joué. Son dossier contient ses textes et ses images, et n'emprunte rien aux autres. Un test vérifie ce qui peut l'être.

Elle ne reprend pas non plus les preuves d'une autre : ni la même arme, ni le même objet, ni le même geste (un poison compté par trois, une fixation défaite, une lettre au juge). À la relecture, on pose les méthodes et les mobiles de toutes les enquêtes côte à côte.

### Une règle propre à chaque enquête

Mesuré : les trois premières enquêtes avaient le même squelette (30 cartes, trois menteurs, le même chemin). Chaque enquête doit donc changer une chose dans la façon de jouer, écrite dans `twist` et annoncée avant la partie. Ce texte se comprend sans avoir joué aux autres enquêtes. Les quatre gestes et l'accusation ne changent pas.

- **Le manoir :** aucune. Il apprend à jouer.
- **Le bief (essai) :** les pistes. Après le premier tri, la pile 2 ne vient plus toute seule. Huit pistes, cinq gratuites, puis 1 point chacune. Une piste ne prend jamais le dernier point. On peut accuser dès le premier tri.
- **Indice de confiance :** une machine accuse quelqu'un en haut de l'écran (`oracle`). Son premier nom vient du tirage, sans rapport avec la solution. Elle change d'avis quand une déclaration tombe, et le carnet montre à qui elle fait confiance. Elle ne sait rien de plus que le joueur. Un innocent aussi se fait prendre deux fois (`twice`) : le coupable et lui nomment chacun un lieu vide, puis donnent une dernière version. Seul le lieu de cette dernière version les sépare. Lui opposer une carte ne coûte rien : Bastiac répond.
- **L'heure de trop (proposé) :** une frise, entre l'heure de la gare et celle du train.

Le linter vérifie les pistes (règles 10 et 11) : chaque carte de la pile 2 appartient à une seule piste, chaque piste donne une carte dans toutes les parties, et suivre toutes les pistes laisse de la crédibilité.

### Le verdict

On peut accuser dès que la première pile est triée. On choisit une réponse par axe : un suspect, une méthode parmi trois, un mobile parmi trois.

| Résultat | Condition |
|---|---|
| Affaire résolue | Trois bonnes réponses, chacune avec sa preuve au carnet |
| Bonne intuition | Trois bonnes réponses, au moins une sans preuve |
| Dossier fragile | Le bon suspect, une autre réponse fausse |
| Erreur judiciaire | Le mauvais suspect |

L'écran final raconte la soirée, montre les contradictions trouvées et manquées, et la crédibilité restante. Il propose une nouvelle partie. Il ne dit pas combien de vérités existent encore à voir.

### Le tirage

L'enquête du manoir compte cinq suspects et **six intrigues** : un suspect en a deux. Il en faut six pour que chacune des trois méthodes et chacun des trois mobiles serve à deux coupables. Avec 6 façons de choisir les deux innocents qui mentent, cela fait 36 parties. On tire d'abord le coupable, puis son intrigue : tous les suspects gardent la même chance. Une même solution ne revient jamais deux fois de suite. Au-delà, le tirage ne tient pas compte des parties passées : éviter toutes les vérités déjà vues finirait par désigner le coupable.

**Limite assumée :** celui qui a vu toutes les intrigues connaît chaque trio. La méthode et le mobile suffisent alors à deviner le coupable, avant d'avoir sa preuve. Il doit encore la réunir, mais l'enquête a donné l'essentiel. La suite de la série prend le relais.

Une enquête peut ajouter des **tirages** : pour une même solution, des cartes changent. Dans L'heure de trop, vingt-quatre tirages décident où chacun dit être allé dans sa deuxième version, l'heure que suivent les machines du train, et l'heure de fermeture des lieux dont personne ne parle. Sans eux, un habitué savait d'avance quel lieu parlait de qui, et trouvait le coupable sans lire les nouvelles versions.

Chaque partie a un code court. Il sert aux tests, et à envoyer la même partie à un ami par un simple lien. Il nomme l'enquête, sa version, l'intrigue, les innocents qui mentent et le tirage, jamais un numéro d'ordre : ajouter une intrigue ne change donc pas les anciens codes. Il est légèrement brouillé, pour ne pas donner le coupable à la lecture.

## 5. Le format d'une enquête

```
cases/manoir/
├── manifest.yaml        # titre, auteurs, licence, avertissements, durée, langues
├── suspects.yaml        # suspects, méthodes et mobiles proposés
├── timeline.yaml        # ce qui arrive dans toutes les parties
├── cards.yaml           # cartes et versions, faits déclarés, pile
├── contradictions.yaml  # paires, type, carte ouverte
├── solution/truths.yaml # intrigues : trio, auteur, récit final
├── text/fr.yaml         # tous les textes, par identifiant
└── assets/              # couverture, images et sons, avec PROVENANCE.yaml
```

Les auteurs écrivent en YAML. La fabrication vérifie les fichiers avec un schéma JSON et produit un JSON par enquête. La solution est à part pour éviter de la lire par accident. Elle n'est pas chiffrée.

### Les faits

Le linter ne comprend pas la prose. Chaque version de carte déclare donc ce qu'elle affirme :

```yaml
- id: declaration-medecin
  kind: dit
  speaker: medecin
  pile: 1
  versions:
    - id: unique
      facts:
        - { key: horloge.etat, from: "23:00", to: "23:01", value: sonne }

- id: horloge
  kind: constat
  pile: 1
  versions:
    - id: marche
      when: { medecin: [honnete] }
      facts:
        - { key: horloge.etat, from: "22:00", to: "24:00", value: sonne }
    - id: arretee
      when: { medecin: [menteur, coupable] }
      facts:
        - { key: horloge.etat, from: "22:40", to: "24:00", value: arretee }
```

**Deux cartes se contredisent quand elles donnent à la même clé deux valeurs différentes sur des heures qui se recouvrent.** Une clé sans heure vaut pour toute la soirée. Après minuit, on continue à compter : 0 h 30 s'écrit `24:30`. Les heures déclarées sont toujours celles d'une seule horloge de référence, même si le texte en donne une autre, comme dans le train. Cette seule règle couvre les quatre types. Le jeu refuse, sans coût, d'opposer une déclaration à l'aveu de la même personne : les deux se contredisent, mais le jeu l'a déjà dit en ouvrant l'aveu.

Dans une partie, chaque suspect a un rôle : `honnete`, `menteur` (innocent qui ment) ou `coupable`. `when` donne les rôles acceptés pour un suspect, ou les réponses acceptées pour `methode` et `mobile`. Une liste veut dire « l'un de ceux-là ». Plusieurs lignes doivent être vraies ensemble. Il n'y a pas d'autre logique.

Le constat qui casse un aveu montre l'intérêt des rôles. Sa version « porte fermée à clé » vaut pour `[honnete, coupable]`, et « porte ouverte » pour `[menteur]`. On rencontre donc « fermée à clé » avec tous les coupables possibles. Elle n'accuse le médecin que s'il a avoué y être allé.

### Ce que le linter refuse

Il parcourt toutes les parties d'une enquête. Pour chacune :

1. Les contradictions calculées et les contradictions déclarées sont exactement les mêmes.
2. Deux constats ne se contredisent jamais.
3. Une seule version de chaque carte s'applique, ou aucune.
4. Les preuves de qui, comment et pourquoi sont toutes atteignables depuis la pile.
5. Chaque axe a une preuve et une seule.

Puis, sur l'ensemble des parties :

6. Chaque suspect est coupable dans au moins une intrigue.
7. Chaque version de carte se rencontre avec au moins deux coupables différents.
8. Chaque méthode et chaque mobile proposés valent pour au moins deux coupables différents.
9. Une contradiction déclarée comme preuve d'une réponse n'apparaît que dans les parties où cette réponse est vraie. Une contradiction sur le comment ou le pourquoi ne désigne jamais un seul coupable.
10. Textes, identifiants, langues, colophon, crédits, licence et provenance sont complets, et les textes tiennent dans la longueur permise.

Chaque erreur nomme la partie, la carte et la règle, avec une phrase qui dit quoi corriger. Le linter ne juge pas la qualité d'un indice. C'est le rôle des tests à l'aveugle.

## 6. Le moteur

TypeScript, Vite et Vitest, sans bibliothèque d'interface. Quatre parties :

- **`engine/rules`** : tirage, gestes, crédibilité, verdict. Sans affichage.
- **`engine/ui`** : cartes, gestes, tableau, carnet, bibliothèque.
- **`tools/case-linter`** : en ligne de commande. Il utilise les règles du moteur, pour ne pas les écrire deux fois.
- **`cases/`** : les enquêtes et un modèle commenté.

Le jeu marche hors ligne après la première visite. La partie en cours et les réglages restent dans le navigateur, sous des noms qui commencent par `bastiac.`, car tous les jeux Kestrafell partagent la même adresse et le même stockage. **Le jeu n'envoie aucune requête en dehors de ses propres fichiers**, et un test le vérifie. Il ne reprend donc ni le comptage des parties ni le formulaire d'avis des autres jeux.

Les textes d'une enquête s'affichent comme du texte, jamais comme du HTML. Ses images passent par une balise image, pour qu'un SVG ne puisse rien exécuter.

**Accessibilité :** lecteur d'écran, clavier, texte agrandi à 200 %, animations réduites si le système le demande. Lisible à 360 pixels de large.

## 7. Travailler à plusieurs

### La base commune

Un dépôt public `kestrafell/bastiac` sert de base de travail. Chaque enquête reste dans son dossier et a un responsable nommé. Contribuer à une enquête ne demande de toucher ni au moteur ni aux autres enquêtes.

| Je veux | Je commence par | Il me faut |
|---|---|---|
| Écrire | Copier `cases/_template`, ou proposer une intrigue | Un éditeur de texte |
| Illustrer | La liste des images manquantes d'une enquête | Un outil de dessin libre ou non, un fichier final sous GPL |
| Traduire | Copier `text/fr.yaml` | Un éditeur de texte |
| Relire ou tester | Un lien vers l'aperçu jouable | Un navigateur |
| Coder | Le guide du moteur | Node |

Tout peut se faire depuis le site de GitHub. Pour ceux qui n'ont pas de compte, un mainteneur peut déposer un dossier reçu autrement, avec l'accord écrit de l'auteur sur la licence. L'éditeur léger de l'étape 4 simplifiera ce cas.

### Les idées, à plusieurs

Fait : une idée tient en cinq lignes (`Titre`, `Où et quand`, `La victime`, `Les suspects`, `Le mensonge`). Le jeu les montre au vote, relit celle qu'on a reçue et copie le tout en texte. Il n'en fabrique pas au hasard : cela remplirait la boîte de propositions vides. Ce texte est aussi le fichier rangé dans `ideas/`. Une ligne vide est une invitation à compléter.

L'envoi sans compte (écrit, pas en ligne) : « Proposer mon idée » l'envoie à kestrafell.com, cinq lignes remplies, sans lien, deux par jour et par connexion. Elle attend dans une page privée, où l'on corrige, publie, refuse ou remplace l'originale. Une idée publiée se voit dans tous les jeux à l'ouverture des idées, sans nouvelle version, et se note aussitôt. Son texte se copie ensuite dans `ideas/`, sous le même nom, pour garder ses votes.

Le chemin d'une idée vers une enquête (proposé), une fois le dépôt ouvert :

1. **Proposer.** Chaque idée a sa discussion sur GitHub. Un formulaire reprend les cinq lignes. Qui n'a pas de compte envoie son texte à Kestrafell, qui le dépose.
2. **Compléter.** On répond dans la discussion. L'auteur garde ce qui lui plaît, et chaque apport retenu est crédité au colophon. Les solutions, elles, se préparent dans une proposition de modification marquée « dévoile tout ».
3. **Choisir.** Les votes donnent un ordre, pas une décision. Une idée s'écrit quand quelqu'un se propose pour les textes et quelqu'un d'autre pour la relecture.
4. **Écrire.** Un brouillon d'enquête, le linter, puis des parties à l'aveugle.

### Les étoiles

But : dans le catalogue, chacun voit ce qui a reçu des étoiles de tous. Fait : on note de 1 à 5 chaque enquête et chaque idée ; le catalogue affiche la moyenne et le nombre de votes de `votes/votes.json`, et peut trier par note. Reste à faire : recevoir les votes. D'ici là, le fichier est vide et le catalogue invite à essayer l'enquête et à la noter.

Le vote commun sans compte (écrit, pas en ligne) : kestrafell.com reçoit la note seulement quand on touche « Envoyer ma note », et rend les totaux quand on ouvre le catalogue ou les idées, au plus toutes les cinq minutes. Une partie, elle, ne demande jamais rien en ligne. Le classement part de cinq votes imaginaires à 3 étoiles, pour qu'un seul vote ne prenne pas la tête. Après les étoiles, on peut cocher jusqu'à trois raisons toutes faites, bonnes ou mauvaises ; le catalogue montre les plus citées. Pas de commentaire libre : il ouvrirait la porte au spam et demanderait un tri. Le serveur garde l'objet noté, la note, les raisons et l'empreinte d'un numéro tiré au sort, sans nom ni cookie. Sans compte, une personne peut voter plusieurs fois : une limite par adresse freine les abus sans les empêcher. Ces étoiles restent donc un avis. Les votes sont recopiés dans `votes/votes.json` à chaque version, et le jeu les affiche hors ligne. Il reste entièrement jouable sans ce service, qui doit être décrit dans la page « À propos » avant sa mise en route.

### Les fiches de contributeur

Chacun remplit une fois `contributors/<pseudo>.yaml`. Ses crédits y renvoient dans toutes ses enquêtes.

```yaml
name: Camille R.          # nom ou pseudo, au choix
links:                    # facultatif, 3 au plus
  site: https://exemple.org
  instagram: camille.dessine
  facebook: camille.dessine
```

- Pour un réseau connu, on donne son identifiant et le jeu fabrique l'adresse. L'adresse mène donc toujours au bon réseau. Elle ne prouve pas que le compte est à cette personne.
- Pour le prouver, on place sur sa page ou son profil un lien vers sa fiche. Un mainteneur le constate, et le crédit porte la mention « lien vérifié ». Sans cette preuve, un lien vers le profil d'une personne connue est refusé.
- Seul `site` accepte une adresse libre, en https, sans paramètres.
- Les liens sont ceux d'une personne ou d'un collectif qui a contribué. Pas de boutique, de lien affilié, de raccourcisseur ni de lien de suivi.
- Le lien s'ouvre seulement si le joueur le touche, après l'affichage de l'adresse complète. Aucun logo ni contenu n'est chargé depuis ces réseaux.
- On ne crée ou modifie que sa propre fiche. Chacun peut faire retirer la sienne. Le crédit garde alors un pseudo ou « Anonyme ». Le dépôt étant public, l'ancien contenu reste dans son historique : le guide le dit avant l'inscription.

### Contre le spam et la publicité cachée

**La CI bloque :** une adresse, un numéro, un courriel ou un identifiant de réseau dans le texte d'une enquête ; un réseau absent de la liste ; plus de trois liens ; une image sans provenance. Elle signale les fiches et les liens modifiés, pour qu'ils soient toujours relus.

**Les relecteurs cherchent :** les marques et les produits réels, les textes visibles dans les images, les liens qui mènent ailleurs que prévu, les comptes créés pour se faire de la publicité.

Une fiche paraît seulement quand une contribution de cette personne est acceptée. Un lien « Signaler » sur la page de l'enquête ouvre un ticket. Un mainteneur peut retirer un lien tout de suite et en discuter ensuite. Une page externe peut changer après sa relecture : les liens sont revus à chaque version publiée.

Les contributions externes sont vérifiées sans accès aux secrets du dépôt, et la CI d'un nouveau venu attend l'accord d'un mainteneur.

### La relecture entre pairs

| Contribution | Relecteurs | En plus |
|---|---|---|
| Correction, traduction, image, fiche, code | 2, dont 1 qui n'a pas travaillé dessus | Accord d'un mainteneur |
| Nouvelle enquête ou nouvelle intrigue | 3 : logique, écriture, liens et publicité cachée | 2 tests à l'aveugle, accord d'un mainteneur |

- Chaque rôle a une liste de contrôle courte, déjà dans la demande.
- Une page de relecture ouvre l'enquête proposée d'un clic. Elle est séparée du jeu et ne lit que des données, jamais du code reçu.
- L'aperçu cache la solution. Le relecteur de la logique la demande par un bouton.
- Un testeur à l'aveugle ne peut pas être aussi relecteur de la logique de la même enquête.
- Les relecteurs et les testeurs sont crédités. Chacun peut signaler qu'il est disponible.
- Une demande sans réponse depuis 14 jours remonte dans une liste visible de tous.

### Qui peut relire

On valide un compte, pas un état civil. Aucune pièce d'identité n'est demandée ni conservée.

- **Tout le monde peut commenter.** Seules les relectures des membres de l'équipe « relecteurs » comptent dans le total.
- **On entre dans l'équipe** après trois contributions acceptées, sur décision d'un mainteneur. (proposé)
- **L'équipe appartient à l'organisation GitHub Kestrafell**, qui exige la double authentification de ses membres.
- **Chaque relecteur déclare ses liens** avec l'auteur : proche, collègue, même collectif. Il peut commenter, mais sa relecture ne compte pas.
- **Les relectures restent publiques** et signées du pseudo. Une relecture sans remarque explique au moins ce qui a été vérifié.
- **Un mainteneur peut retirer un relecteur** et faire refaire ses relectures.

Cela n'empêche pas une personne patiente de tenir deux comptes. C'est pourquoi un mainteneur garde le dernier mot.

**Au démarrage (proposé) :** il n'y aura pas assez de relecteurs. Kestrafell développe d'abord le moteur et le manoir seul, avec les tests à l'aveugle. Les règles ci-dessus s'appliquent dès la première contribution externe. Tant que les relecteurs manquent, une enquête reste en aperçu, marquée « en relecture ». On n'abaisse pas le nombre.

## 8. Licences

- Code, enquêtes, textes, images et sons : **GPL-3.0-or-later**. Les autres jeux Kestrafell mettent dessins et textes sous CC BY-SA. Bastiac s'en écarte, comme demandé dans le dossier.
- Le nom et le logo Kestrafell sont exclus, comme dans les autres jeux.
- **Seule exception (proposé) :** les polices sous OFL 1.1, avec leur licence à côté.
- **Permission pour les boutiques d'applications (proposé) :** reprendre celle de `kestrafell/casse-en-carton` (fichier `LISEZMOI.txt`) dès le premier jour. L'ajouter plus tard demanderait l'accord de chaque auteur.
- `Signed-off-by` obligatoire sur chaque contribution. La CI le vérifie, ainsi que `PROVENANCE.yaml`.
- **L'IA est autorisée pour tout** : code, textes, images et sons. Deux conditions : `PROVENANCE.yaml` indique l'outil et la part de retouche humaine, et les conditions de l'outil permettent de publier sous GPL.
- **Les images faites par une IA sont publiées sous GPL-3.0-or-later**, comme le reste. Selon le pays, une image entièrement générée n'est peut-être protégée par aucun droit d'auteur. La GPL ne pourrait alors pas en limiter la reprise. Cela ne gêne pas le jeu.
- Une image qui imite une œuvre, une marque ou une personne réelle est refusée, quel que soit l'outil.

## 9. Vérification

- **Tests** des règles, du tirage, du linter et de chaque enquête.
- **Joueurs simulés** sur toutes les parties. Premières cibles, à ajuster après de vraies parties : un joueur qui oppose les cartes du même sujet sans juger résout moins de 5 % des affaires, un joueur attentif environ 60 %.
- **Tests à l'aveugle :** au moins deux personnes, sur deux intrigues différentes, sans avoir vu les fichiers. On note la durée, ce qui a paru injuste et l'envie de rejouer.
- **Écrans** de 5 et 6 pouces.

## 10. Étapes

1. **Prototype gris.** Les six intrigues du manoir avec des textes provisoires, sans dessins ni bibliothèque. Le coupable change donc vraiment d'une partie à l'autre. Le responsable du projet et deux autres personnes y jouent. On continue si au moins deux sur trois veulent refaire une partie. Sinon, on revoit les gestes avant d'écrire le reste.
2. **Première version.** Bibliothèque, format, linter, enquête du manoir complète, tableau, verdict, hors ligne, règles de licence et CI.
3. **Preuve de la série.** L'enquête du train, écrite sans changer le moteur. Le format 1.0 est figé après.
4. **Ouverture.** Fiches, page de relecture, modèles de demandes, éditeur léger, import d'une enquête depuis un fichier, guide des auteurs.
5. **Diffusion.** Traductions, F-Droid avec Capacitor, index de catalogues tiers.

## 11. Laissé au constructeur

Noms, décor et intrigue du manoir. Style visuel, à montrer avant de dessiner toutes les cartes. Animations et sons. Réglage fin de la crédibilité et de la taille des piles.

**Le nom.** La série s'appelle **« Bastiac »**, du nom de son enquêtrice, retenu le 30 décembre 2026. Chaque enquête ajoute son sous-titre : « Bastiac : Le manoir ». Aucun jeu, aucune entreprise et aucun enquêteur de ce nom trouvés. Les marques (classes 9, 28 et 41), l'App Store et Google Play restent à vérifier avant toute annonce.

## 12. Corrections après validation

| Problème trouvé | Correction |
|---|---|
| Opposer les cartes du même sujet sans réfléchir résolvait 49 % des affaires | Crédibilité de 9, erreur à 3, mesurées sur les vraies règles : environ 1 % |
| L'objectif « joueur au hasard » était atteint avec n'importe quel réglage | Remplacé par ce joueur sans jugement |
| Un prototype à une seule intrigue aurait toujours eu le même coupable | Six intrigues, avec des textes provisoires |
| Le code d'une partie aurait changé à chaque intrigue ajoutée | Le code nomme ce qu'il contient |
| Les heures après minuit et le fuseau du train étaient ambigus | Une seule horloge de référence, qui continue après 24:00 |
| Les jeux Kestrafell partagent le même stockage de navigateur | Noms préfixés par `bastiac.` |
| Le nom « Alibi » est déjà très utilisé | La série s'appelle « Bastiac » |
| La règle sur l'IA était trop stricte | IA autorisée, outil déclaré, images sous GPL |

## Mini-affaire (essai)

Une scène, trois suspects, une dizaine de cartes, une seule solution, environ cinq minutes. Elle sert d'accueil : les premières cartes apprennent les gestes, à la place de l'essai du facteur.

- Les mini-affaires sont dans `minis/`, avec le même format qu'une enquête et un champ `mini`. Elles ne sont ni sur l'étagère, ni au catalogue, ni au vote tant que l'essai n'est pas concluant.
- Les cartes arrivent dans l'ordre écrit. Deux questions seulement : qui, et pourquoi.
- Deux suspects doivent rester possibles jusqu'aux deux dernières cartes. Une carte ne donne jamais à la fois la personne et la raison avant la dernière.
- L'écran d'accusation dit quelle réponse a sa preuve. Une grande enquête ne le dit pas : ce serait désigner la personne qu'on vient de confondre.
- `tools/case-linter` ne les contrôle pas encore : ses règles supposent plusieurs coupables. `tests/galette.test.ts` vérifie la première.
- Une mini-affaire peut être plus difficile (`hard`) : elle ne dit pas combien mentent, ne donne pas de conseil, et des cartes vraies y ont l'air de s'opposer. Elle peut aussi poser ses propres questions (`questions`).
- À valider avec cinq vraies personnes, sans rien leur expliquer, avant d'ouvrir le format aux contributeurs.

**Le poème (« L'exemplaire sept »).** Des cartes `pile: 'poeme'` restent à l'écran toute la partie, hors des six places. Elles sont toujours vraies, ne s'archivent pas, et se confrontent comme les autres. Pendant le choix, le poème prend la place de la carte et ses vers deviennent des boutons. Une explication de contradiction constate, elle ne conclut pas à la place du joueur.

Une affaire annoncée difficile (`level`) n'aide plus : le joueur range ses cartes, et rien ne dit s'il a ses preuves. Bastiac peut répondre à une paire précise (`replies`) ; si l'idée est juste mais la preuve manque (`free`), cela ne coûte rien. L'accueil montre une seule petite affaire, et plus aucune dès qu'une grande enquête est résolue. Toutes restent au catalogue.
