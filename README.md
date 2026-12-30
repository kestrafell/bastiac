# Bastiac

Un jeu d'enquête pour téléphone, libre, gratuit et sans publicité. Il se joue dans le navigateur, sans rien installer, même sans connexion. Tu tries des cartes, tu confrontes celles qui se contredisent, puis tu dis qui, comment et pourquoi.

Ceci est un **prototype**. Il sert à savoir si les gestes et les déductions donnent envie de refaire une partie. Trois enquêtes : « Le manoir », « Le bief » et « L'heure de trop ». Les textes sont provisoires.

**Attention : `cases/` contient les solutions.** Joue avant de l'ouvrir.

## Jouer

Il faut Node 22.

```bash
npm install
```

```bash
npm run dev
```

`npm run build` crée aussi `dist/bastiac-prototype.html` : tout le jeu dans un seul fichier, à envoyer ou à ouvrir directement.

## Vérifier

| Commande | Ce qu'elle vérifie |
|---|---|
| `npm run check` | les types |
| `npm test` | les règles, la logique des trois enquêtes, sur leurs 36 parties chacune, l'équilibre |
| `npm run e2e` | de vraies parties au doigt et au clavier (après `npm run build`) |
| `npm run arene` | la difficulté, avec sept profils de joueurs simulés |

Les tests dans le navigateur demandent Playwright, installé à part : `npm install -g playwright`.

## Où sont les choses

- `engine/rules` : les règles, sans écran.
- `engine/ui` : l'écran.
- `engine/ui/kestrafell` : le logo du studio, à garder tel quel. Une version modifiée du jeu doit le retirer.
- `cases` : les enquêtes, et donc les solutions. `images/` contient une couverture et un portrait par suspect.
- `ideas` : les idées de prochaines enquêtes, un fichier texte chacune.
- `votes` : les étoiles reçues, affichées dans le catalogue.
- `maquettes` : les dessins, tracés par du code. `node maquettes/render.cjs` refait les images du jeu.
- `tools/case-linter` : le contrôle de la logique d'une enquête.
- `docs/superpowers` : la conception et le plan.

Licence : GPL v3 ou ultérieure, voir `LICENSING.md`.
