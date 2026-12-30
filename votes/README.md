# Les étoiles reçues

`votes.json` compte les étoiles de chaque enquête et de chaque idée : combien de fois 1, 2, 3, 4 et 5 étoiles.

```json
{ "enquete:manoir": [0, 1, 2, 5, 4], "idee:mortes-eaux": [0, 0, 1, 3, 2] }
```

Le jeu lit ce fichier et affiche la moyenne dans le catalogue. Il ne contient que des votes reçus : jamais de nombre inventé, ni d'exemple.
