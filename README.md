# Bastiac

Un jeu d'enquête pour téléphone, libre, gratuit et sans publicité. Il se joue dans le navigateur, sans rien installer, même sans connexion. Tu tries des cartes, tu confrontes celles qui se contredisent, puis tu dis ce qui s'est passé.

Cinq grandes enquêtes : « Le manoir », « Le bief », « L'heure de trop », « Indice de confiance » et « Le disque a sauté ». Quatre petites affaires, de cinq à dix minutes : « La part du pauvre », « La faute », « L'exemplaire sept » et « Celle qui danse ».

**Attention : `cases/`, `minis/` et `tests/` dévoilent des solutions.** Joue avant de les ouvrir.

## Jouer

En ligne : https://kestrafell.github.io/bastiac/

Pour le lancer chez toi :

Il faut Node 22.

```bash
npm install
```

```bash
npm run dev
```

`npm run build` crée le site dans `dist/`, et `dist/bastiac.html` : tout le jeu dans un seul fichier, à envoyer ou à ouvrir directement.

Sur le site, chaque enquête est un fichier à part. Celles de l'étagère sont gardées sur l'appareil et se jouent sans connexion. Les autres, et les petites affaires, restent en ligne. Le fichier unique contient tout. En retirer une n'efface ni la partie, ni les solutions, ni la note.

Chaque envoi sur `main` met le site à jour, si tous les tests passent. `public/` contient l'icône et l'image d'aperçu des liens.

## Écrire une enquête

Voir `CONTRIBUTING.md`, le carnet des auteurs : la forme est libre, le fond a quelques limites, et les leçons apprises y sont notées.

## Changer une enquête

- `cases/catalogue.json` dit quelles enquêtes sont au catalogue, et dans quel ordre.
- Une faute corrigée, une phrase plus claire : rien d'autre à faire. Les parties en cours continuent.
- Une carte, un indice, une règle ou une solution qui change : c'est une nouvelle édition. Augmente `version`, écris dans `news` ce qui change sans rien dévoiler, puis lance `npm run editions`. Les parties en cours de l'ancienne édition s'arrêtent, et le jeu le dit. `npm test` refuse un changement sans nouvelle édition.

## Vérifier

| Commande | Ce qu'elle vérifie |
|---|---|
| `npm run check` | les types |
| `npm test` | les règles, la logique de chaque enquête sur toutes ses parties, l'équilibre |
| `npm run e2e` | de vraies parties au doigt et au clavier (après `npm run build`) |
| `npm run arene` | la difficulté, avec sept profils de joueurs simulés |

Les tests dans le navigateur demandent Playwright, installé à part :

```bash
npm install -g playwright && playwright install chromium
```

```bash
NODE_PATH=$(npm root -g) npm run e2e
```

## Un problème ?

« Rapporter un problème » est sur l'étagère, sous la présentation d'une affaire, dans le carnet et à la fin. Le message donne l'affaire, son édition et l'écran, et tu vois tout avant. Quand le site est ouvert (`votes` dans `index.html`), il part directement, sans nom ni adresse. Sinon, le jeu prépare un courriel. L'adresse est dans `engine/ui/kestrafell/contact.ts` : une version modifiée met la sienne, et change ou vide aussi `votes`.

## Les parties comptées

Sur le site de Kestrafell, et seulement là, le jeu envoie l'affaire et l'issue de la partie : commencée, réussie, à moitié, ratée. Rien sur le joueur. Rien ne part du fichier unique, des copies hébergées ailleurs, ni d'un navigateur qui demande à ne pas être suivi. Une nouvelle affaire s'ajoute à la fin de `COUNTED` (`engine/rules/plays.ts`) et au même rang sur le site.

## Où sont les choses

- `engine/rules` : les règles, sans écran.
- `engine/ui` : l'écran.
- `engine/ui/sound.ts` et `noises.ts` : les bruits, fabriqués par du code, une matière par enquête. Coupés au départ.
- `engine/ui/kestrafell` : le logo du studio, à garder tel quel, et son adresse. Une version modifiée du jeu doit le retirer.
- `cases` et `minis` : les enquêtes et les petites affaires, et donc les solutions. `images/` contient une couverture et un portrait par suspect.
- `ideas` : les idées de prochaines enquêtes, un fichier texte chacune.
- `votes` : les étoiles reçues, affichées dans le catalogue.
- `maquettes` : les dessins, tracés par du code. `node maquettes/render.cjs` refait les images du jeu.
- `tools/case-linter` : le contrôle de la logique d'une enquête.

Licence : GPL v3 ou ultérieure, voir `LICENSING.md`.
