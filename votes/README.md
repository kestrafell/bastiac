# Les étoiles reçues

`votes.json` compte les étoiles de chaque enquête et de chaque idée : combien de fois 1, 2, 3, 4 et 5 étoiles.

```json
{ "enquete:manoir": [0, 1, 2, 5, 4], "idee:annuaire-de-l-an-passe": [0, 0, 1, 3, 2] }
```

À côté, `avis` compte les raisons cochées :

```json
{ "avis": { "enquete:manoir": { "histoire": 4, "difficile": 2 } } }
```

Les raisons sont dans `engine/rules/votes.ts`, et la même liste est sur le site, dans `etoiles/commun.php`. Change les deux ensemble.

Les votes arrivent sur kestrafell.com, dans `etoiles/` du dépôt du site. L'adresse s'écrit dans `index.html`, à la ligne `<meta name="votes">`. Vide, le jeu n'envoie et ne demande rien. Avant chaque version, on recopie ici la réponse de cette adresse, et chaque nouvelle enquête ou idée s'ajoute à la liste du site.

Le jeu lit ce fichier et affiche la moyenne dans le catalogue. Il ne contient que des votes reçus : jamais de nombre inventé, ni d'exemple.
