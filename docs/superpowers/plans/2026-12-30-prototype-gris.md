# Prototype gris de Bastiac : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Une partie complète du manoir, en gris, jouable sur téléphone, pour savoir si trier et confronter est amusant.

**Architecture:** Les règles sont des fonctions pures, sans affichage. L'enquête est une donnée typée que le contrôleur vérifie sur les 36 parties. L'interface lit l'état et appelle les règles. Les règles et le contrôleur serviront à la première version. L'interface grise et les textes sont provisoires.

**Tech Stack:** Node 22, TypeScript 7, Vite 8, Vitest 5, Playwright déjà installé hors du projet.

**Spec:** `docs/superpowers/specs/2026-12-30-bastiac-design.md`

## Global Constraints

- Aucune dépendance à l'exécution. Aucune requête en dehors des fichiers du jeu.
- GPL-3.0-or-later partout. Commits signés (`git commit -s`).
- Textes du jeu en français, tutoiement, 200 signes au plus par carte.
- Tableau : 6 places. Crédibilité : 9. Confrontation fausse : 3. Reprise aux archives : 1.
- 5 suspects, 3 méthodes, 3 mobiles, 6 intrigues, 2 innocents menteurs, 36 parties.
- Pile : 14 cartes, puis 13. Trois aveux au plus.
- Clés de stockage préfixées par `bastiac.`.
- La commissaire Judith Bastiac ne donne jamais d'indice. Ses remarques ne dépendent que du geste, jamais de la solution.
- Largeur minimale : 360 pixels. Chaque geste a un bouton et une touche.
- **Ne jamais dire dans la conversation qui est coupable, ni ce que cache un suspect : le responsable du projet est testeur.** Tout cela reste dans `cases/manoir/`.

## Review Focus

- Tableau plein quand on épingle : on choisit la carte qui part, et on peut annuler (tâche 3 et 6).
- Crédibilité à zéro au milieu de la pile : le verdict s'ouvre, le carnet reste lisible (tâches 3 et 6).
- Page rechargée en pleine partie : on reprend au même point ; une sauvegarde illisible lance une partie neuve sans erreur (tâche 6).
- Geste hésitant ou en diagonale : la carte revient, rien ne se joue (tâche 6).
- Lien de partie abîmé ou d'une autre version : message clair et partie neuve (tâches 1 et 6).

## Fichiers

```
engine/rules/types.ts     types d'une enquête
engine/rules/party.ts     parties, tirage, code, cartes distribuées
engine/rules/clash.ts     deux cartes se contredisent-elles ?
engine/rules/session.ts   état d'une partie et gestes
engine/rules/verdict.ts   résultat de l'accusation
engine/ui/                écran gris : app.ts, swipe.ts, save.ts, style.css
tools/case-linter/check.ts
cases/manoir/case.ts      l'enquête (deviendra du YAML à l'étape 2)
tests/                    un fichier par module, joueurs simulés, e2e/
```

---

### Task 1: Le dépôt et les parties

**Files:** Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `LICENSE`, `LICENSING.md`, `.gitignore`, `engine/rules/types.ts`, `engine/rules/party.ts`. Test: `tests/party.test.ts`, `tests/small-case.ts`.

**Interfaces:**
- Produces, dans `types.ts` :

```ts
export type Role = 'honnete' | 'menteur' | 'coupable'
export type Axis = 'qui' | 'comment' | 'pourquoi'
export type ClashType = 'chronologique' | 'spatiale' | 'linguistique' | 'motif'
export interface Named { id: string; name: string }
export interface Fact { key: string; value: string; from?: string; to?: string; needsDetail?: boolean }
/** Toutes les lignes doivent être vraies. Une liste veut dire « l'un de ceux-là ». */
export interface When { roles?: Record<string, Role[]>; methode?: string[]; mobile?: string[] }
export interface CardVersion { id: string; when?: When; text: string; detail?: string; facts: Fact[] }
export interface Card { id: string; kind: 'dit' | 'constat'; title: string; speaker?: string; pile: 1 | 2 | 'aveu'; versions: CardVersion[] }
export interface Contradiction { cards: [string, string]; type: ClashType; explain: string; opens?: string; proves?: Axis }
export interface Intrigue { id: string; culprit: string; method: string; motive: string; story: string }
export interface Case {
  id: string; version: number; title: string; intro: string; liars: number
  suspects: Named[]; methods: Named[]; motives: Named[]
  cards: Card[]; contradictions: Contradiction[]; intrigues: Intrigue[]
}
export interface Party { intrigue: string; liars: string[] }
export interface ShownCard { id: string; kind: Card['kind']; title: string; speaker?: string; pile: Card['pile']; version: string; text: string; detail?: string; facts: Fact[] }
```

- Produces, dans `party.ts` : `allParties(c: Case): Party[]`, `drawParty(c: Case, rng: () => number): Party`, `partyCode(c: Case, p: Party): string`, `parseCode(c: Case, code: string): Party | undefined`, `deal(c: Case, p: Party): ShownCard[]`, `roleOf(c: Case, p: Party, suspect: string): Role`.

- [ ] **Step 1:** Créer le projet sur le modèle de `kestrafell/jai-plus-de-batterie` : mêmes versions de TypeScript, Vite et Vitest, même `tsconfig.json` avec `include: ["engine", "cases", "tools", "tests", "vite.config.ts"]`. Scripts : `check` = `tsc -p .`, `test` = `vitest run`, `dev`, `build`, `e2e`. `LICENSING.md` reprend la section 8 de la conception et la permission des boutiques de `kestrafell/casse-en-carton`.
- [ ] **Step 2:** Écrire `tests/small-case.ts`, qui exporte `smallCase: Case` : une enquête abstraite (suspects `s0` à `s4`, méthodes `m0` à `m2`, mobiles `w0` à `w2`) avec la structure de cartes de la section 4. Trios : `(s0,m0,w0) (s1,m0,w1) (s2,m1,w0) (s3,m1,w2) (s4,m2,w2) (s0,m2,w1)`.
- [ ] **Step 3:** Écrire les tests, puis les voir échouer avec `npm test`.

```ts
test('36 parties distinctes', () => {
  expect(new Set(allParties(smallCase).map((p) => partyCode(smallCase, p))).size).toBe(36)
})
test('chaque suspect est coupable une fois sur cinq', () => {
  // rng régulier : 3 000 tirages, écart toléré 3 points
  for (const s of smallCase.suspects) expect(shareOfCulprit(s.id, 3000)).toBeCloseTo(0.2, 1)
})
test('27 cartes en pile et 3 aveux', () => {
  for (const p of allParties(smallCase)) {
    const cards = deal(smallCase, p)
    expect([1, 2, 'aveu'].map((n) => cards.filter((c) => c.pile === n).length)).toEqual([14, 13, 3])
  }
})
test('un code se relit, même après un ajout d’intrigue', () => {
  const p = allParties(smallCase)[7], code = partyCode(smallCase, p)
  const more = { ...smallCase, intrigues: [{ ...smallCase.intrigues[0], id: 'neuve' }, ...smallCase.intrigues] }
  expect(parseCode(more, code)).toEqual(p)
})
test('un code abîmé ou d’une autre version est refusé', () => {
  const code = partyCode(smallCase, allParties(smallCase)[0])
  expect(parseCode(smallCase, code.slice(1))).toBeUndefined()
  expect(parseCode({ ...smallCase, version: 2 }, code)).toBeUndefined()
})
```

- [ ] **Step 4:** Écrire `party.ts`. `drawParty` tire le coupable, puis son intrigue, puis les menteurs. Le code encode `enquête|version|intrigue|menteurs` avec une somme de contrôle, brouillé en base64url. `npm test` et `npm run check` passent.
- [ ] **Step 5:** `git commit -s -m "Pose le projet et le tirage des parties"`

### Task 2: Les contradictions et le contrôleur

**Files:** Create: `engine/rules/clash.ts`, `tools/case-linter/check.ts`. Test: `tests/clash.test.ts`, `tests/check.test.ts`.

**Interfaces:**
- Consumes: types et `party.ts` de la tâche 1.
- Produces: `clash(a: ShownCard, b: ShownCard, seen?: ReadonlySet<string>): 'oui' | 'non' | 'observer'` ; `seen` contient les identifiants des cartes observées, et son absence veut dire que tout est vu. `checkCase(c: Case): Problem[]` avec `interface Problem { rule: number; party?: string; card?: string; message: string }`. `rule` suit la numérotation de la section 5.

- [ ] **Step 1:** Tests de `clash` : même clé et valeurs différentes sur des heures qui se recouvrent donne `oui` ; heures disjointes ou qui se touchent seulement (`22:00-22:40` et `22:40-23:00`) donne `non` ; clé sans heure donne `oui` ; `24:30` vient après `23:50` ; fait avec `needsDetail` non observé donne `observer`.
- [ ] **Step 2:** Tests du contrôleur. `checkCase(smallCase)` renvoie `[]`. Puis un cas cassé par règle, de 1 à 10, chacun fabriqué en modifiant `smallCase`, avec l'assertion `expect(checkCase(broken).map((p) => p.rule)).toContain(n)`. Pour la règle 10 : un texte de 201 signes.
- [ ] **Step 3:** Écrire les deux modules. Messages en français, sur le modèle : « Partie X : les cartes A et B se contredisent, mais rien ne le déclare. Ajoute la contradiction ou change un des faits. » Tests verts.
- [ ] **Step 4:** `git commit -s -m "Vérifie une enquête sur toutes ses parties"`

### Task 3: Les gestes et le verdict

**Files:** Create: `engine/rules/session.ts`, `engine/rules/verdict.ts`. Test: `tests/session.test.ts`, `tests/verdict.test.ts`.

**Interfaces:**
- Consumes: `deal`, `clash`.
- Produces:

```ts
export interface Session {
  code: string; pile: string[]; second: string[]; board: string[]; archive: string[]
  observed: string[]; tried: string[]; found: string[]; credibility: number; over: boolean
}
export type Outcome = { state: Session; result: 'fait' | 'plein' | 'juste' | 'faux' | 'deja' | 'observer' | 'interdit' }
export function start(c: Case, p: Party, rng: () => number): Session
export function pin(s: Session, out?: string): Outcome            // carte du dessus
export function archive(s: Session): Outcome                       // carte du dessus
export function observe(c: Case, s: Session, card: string): Outcome
export function confront(c: Case, s: Session, a: string, b: string): Outcome
export function restore(s: Session, card: string, out?: string): Outcome
export const canAccuse: (s: Session) => boolean
// verdict.ts
export interface Answer { qui: string; comment: string; pourquoi: string }
export type Verdict = 'resolue' | 'intuition' | 'fragile' | 'erreur'
export function judge(c: Case, s: Session, a: Answer): { verdict: Verdict; proven: Axis[]; missed: Contradiction[] }
```

- [ ] **Step 1:** Tests des gestes, un par ligne :
  - épingler la 7e carte sans `out` donne `plein` et ne change rien ; avec `out`, cette carte part aux archives sans coût ;
  - une confrontation fausse passe la crédibilité de 9 à 6, la même répétée donne `deja` sans coût, dans les deux sens ;
  - une erreur de trop donne `credibility: 0` et `over: true`, puis chaque geste donne `interdit` ;
  - une confrontation juste ajoute à `found`, et pose l'aveu sur le dessus de la pile une seule fois ;
  - `observer` ne coûte rien et ne compte pas comme une tentative ;
  - confronter deux cartes dont aucune n'est épinglée donne `interdit` ;
  - reprendre une carte aux archives coûte 1, et peut mener à zéro ;
  - la seconde pile arrive quand la première est vide, et `canAccuse` devient alors vrai ; il l'est aussi à zéro ;
  - aucun geste ne modifie l'état reçu.
- [ ] **Step 2:** Tests du verdict : les quatre résultats de la section 4, et `missed` qui liste les contradictions de la partie absentes de `found`.
- [ ] **Step 3:** Écrire les deux modules, tests verts, puis `git commit -s -m "Ajoute les gestes et le verdict"`.

### Task 4: L'équilibre avec de vraies parties

**Files:** Create: `tests/players.ts`. Test: `tests/balance.test.ts`.

**Interfaces:**
- Consumes: `session.ts`, `verdict.ts`.
- Produces: `play(c: Case, p: Party, skill: { sees: number; imagines: number; tries: boolean }, rng: () => number): Verdict`. Le joueur trie la pile dans l'ordre, avec 6 places, et n'oppose que des cartes qui partagent une clé.

- [ ] **Step 1:** Mesurer 100 parties par partie possible, soit 3 600 par joueur : sans juger `{0, 0, true}`, moyen `{0.6, 0.2, true}`, attentif `{0.85, 0.08, true}`.
- [ ] **Step 2:** Tests : sans juger, moins de 5 % de `resolue` ; attentif, entre 45 % et 75 %.
- [ ] **Step 3:** Si une cible est manquée, essayer dans cet ordre : crédibilité de 5 à 8, puis coût de reprise 0 ou 1. Reporter les valeurs et le tableau mesuré dans la section 4 de la conception. Si rien ne convient, s'arrêter et le dire.
- [ ] **Step 4:** `git commit -s -m "Mesure l'équilibre avec des joueurs simulés"`

### Task 5: L'enquête du manoir, textes provisoires

**Files:** Create: `cases/manoir/case.ts`, qui exporte `manoir: Case`. Test: `tests/manoir.test.ts`.

**Interfaces:**
- Consumes: les types et `checkCase`.

- [ ] **Step 1:** Test : `expect(checkCase(manoir)).toEqual([])`, 48 textes en tout, 6 intrigues.
- [ ] **Step 2:** Écrire l'enquête. Un manoir isolé par la tempête, une victime, cinq suspects aux métiers et aux voix distincts. Règles d'écriture :
  - chaque déclaration dit où était le suspect ou ce qu'il a perçu, avec assez de concret pour présenter la personne ;
  - la contradiction demande une petite déduction : jamais le même mot nié d'une carte à l'autre ;
  - les deux versions d'un constat ont la même longueur et le même ton, et la version sans contradiction paraît aussi louche que l'autre ;
  - les écrits sur la méthode et le mobile ne nomment aucun suspect ;
  - chaque aveu avoue quelque chose de gênant mais sans rapport avec le meurtre ;
  - chaque récit final tient en 3 à 5 phrases et relie coupable, méthode et mobile ;
  - noms inventés, sans clin d'œil à une œuvre protégée.
- [ ] **Step 3:** Relire les 36 parties par script : afficher chaque paire contradictoire avec ses deux textes, et vérifier à la lecture que les textes disent bien ce que les faits déclarent. Corriger.
- [ ] **Step 4:** `git commit -s -m "Écrit les six intrigues provisoires du manoir"`

### Task 6: L'écran gris

**Files:** Create: `index.html`, `engine/ui/app.ts`, `engine/ui/swipe.ts`, `engine/ui/save.ts`, `engine/ui/style.css`, `tools/e2e.mjs`. Test: `tests/swipe.test.ts`, `tests/save.test.ts`, `tests/e2e/partie.cjs`, `tests/e2e/acces.cjs`.

**Interfaces:**
- Consumes: tout ce qui précède.
- Produces: `readSwipe(dx: number, dy: number, ms: number): 'droite' | 'gauche' | 'haut' | 'bas' | null` ; `save(s: Session): void` ; `load(c: Case): Session | undefined`.

Un seul écran : crédibilité en haut, carte au centre, quatre boutons nommés, tableau de 6 places en bas, accès aux archives et au carnet. Gris, une police système, aucune image. Une carte tirée vers le haut fait briller les cartes épinglées : on en touche une pour confronter, ou on annule.

- [ ] **Step 1:** Tests de `readSwipe` : moins de 60 pixels donne `null` ; un axe qui ne dépasse pas l'autre d'au moins une fois et demie donne `null` ; les quatre directions sont reconnues ; un geste vif de 40 pixels en moins de 150 ms compte.
- [ ] **Step 2:** Tests de `save` et `load` : aller-retour identique ; texte illisible, code inconnu ou stockage refusé donne `undefined` sans erreur. Clé : `bastiac.partie`.
- [ ] **Step 3:** Écrire l'écran. Touches : flèches pour les gestes, Échap pour annuler. L'accueil gris affiche l'introduction, la règle « Ce que quelqu'un dit ou écrit peut être faux. Ce que tu constates est toujours vrai. », les quatre gestes et le bouton « Commencer ». Un lien `#partie=CODE` ouvre cette partie.
- [ ] **Step 4:** Écran final : résultat, récit, contradictions trouvées et manquées, « Nouvelle partie ». Puis quatre questions facultatives : « Tu refais une partie ? », « Combien de minutes ? », « Qu'est-ce qui t'a paru injuste ? », « Quel geste t'a gêné ? », et un bouton « Copier mes réponses ». Rien n'est envoyé.
  Bastiac dit une phrase à l'accueil, une au verdict et une remarque après chaque confrontation fausse.
- [ ] **Step 5:** `tests/e2e/partie.cjs`, à 360 × 640 : une partie gagnée au doigt, une perdue par crédibilité avec carnet encore lisible, tableau plein puis annulation, rechargement en pleine partie, lien abîmé avec message, aucune requête hors de l'adresse du jeu. `acces.cjs` : une partie complète au clavier, noms accessibles sur chaque bouton, aucun débordement avec un texte à 200 %.
- [ ] **Step 6:** `npm run check && npm test && npm run build && npm run e2e` passent. `git commit -s -m "Rend le prototype jouable"`

### Task 7: Le prêt pour les testeurs

**Files:** Create: `README.md`, `.github/workflows/tests.yml`, `tools/onefile.mjs`.

- [ ] **Step 1:** `tools/onefile.mjs` range le jeu dans un seul fichier `dist/bastiac-prototype.html`, qui marche ouvert depuis le disque. Le test e2e `partie.cjs` passe aussi sur ce fichier.
- [ ] **Step 2:** La CI lance `check`, `test`, `build` et `e2e`, avec `permissions: contents: read`. Elle ne publie rien : le prototype se partage par fichier.
- [ ] **Step 3:** Le README dit ce qu'est le prototype, comment y jouer, et prévient que `cases/` contient les solutions.
- [ ] **Step 4:** Captures à 360 × 640 de l'accueil, d'une carte, d'une confrontation et du verdict, regardées une par une. Corriger ce qui se lit mal.
- [ ] **Step 5:** `git commit -s -m "Prépare le prototype pour les testeurs"`

## Après le prototype

Le responsable et deux autres personnes jouent chacun au moins deux parties. On continue vers la première version si au moins deux sur trois veulent refaire une partie. Sinon, on revoit les gestes. La bibliothèque, le format YAML, les fiches et la relecture entre pairs auront leur propre plan.
