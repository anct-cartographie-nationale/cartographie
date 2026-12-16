# Guide de contribution

## 📑 Table des matières

- 📦 [Prérequis](#prerequisites)
- 🚀 [Démarrage rapide](#getting-started)
- 🛠️ [Commandes disponibles](#available-scripts)
- 🤝 [Exigences](#requirements)
- 🏗️ [Technologies utilisées](#built-with)
- 🏷️ [Versionnage](#versioning)

<h2 id="prerequisites">📦 Prérequis</h2>

Assurez-vous d’avoir les outils suivants installés avant de configurer le projet :

- [Git](https://git-scm.com/): système de gestion de versions distribué
- [Node.js](https://nodejs.org/): environnement d’exécution pour JavaScript, dans la version indiquée par `.node-version`
- [pnpm](https://pnpm.io/): gestionnaire de paquets pour projets Node.js
- [OpenTofu](https://opentofu.org/docs/intro/install/): seulement pour lire un plan d’infrastructure en local

### Recommandation

> Pour faciliter la gestion des versions de Node.js, vous pouvez utiliser [fnm](https://github.com/Schniz/fnm), qui permet d’installer et de changer facilement de version en ligne de commande.

<h2 id="getting-started">🚀 Démarrage rapide</h2>

Suivez ces étapes pour configurer le projet :

### 1. Cloner le dépôt localement

```bash
git clone git@github.com:anct-cartographie-nationale/cartographie.git
```

### 2. Installer les dépendances

```bash
cd cartographie
pnpm install
```

Après ces étapes, vous êtes prêt à travailler sur le projet. Bon développement ! 🎉

<h2 id="available-scripts">🛠️ Commandes disponibles</h2>

Voici les principales commandes utiles au développement :

### `pnpm dev`

Lance l’application en mode développement.\
Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

La page se rechargera automatiquement en cas de modifications.

### `pnpm build`

Construit l’application pour la production dans le dossier `.next`.

### `pnpm test`

Lance le framework de tests [Vitest](https://vitest.dev/).\
Les tests se relancent automatiquement à chaque modification.

### `pnpm test:mutation`

Lance les tests de mutation de [Stryker](https://stryker-mutator.io/) sur le code pur testé : `domain/`, `action/`, les presenters et `src/libraries`. Le score doit rester au-dessus du seuil de `stryker.config.mjs`. Avec `MUTATION_FICHIERS` (une liste de fichiers, un par ligne), seuls ces fichiers sont mutés.

### `pnpm coverage:merge`

Réunit la couverture des tests unitaires, des spécifications Cucumber, des interactions des stories et des tests de bout en bout (leurs fichiers `coverage-final.json`) dans `coverage-total/`, sur le périmètre de `scripts/couverture/perimetre.mjs`, et échoue sous les seuils qui y sont fixés. La CI publie ce rapport et son badge avec la documentation.

### `pnpm test:e2e:coverage`

Joue les tests de bout en bout de [Playwright](https://playwright.dev/) en relevant au passage la couverture V8 de Chromium et du serveur Next, construit sans minification et avec ses source maps. `pnpm coverage:e2e` la convertit ensuite dans `coverage-e2e/`, comme Vitest le fait pour sa couverture V8. Sans `COUVERTURE_V8`, `pnpm test:e2e` ne relève rien.

### `pnpm test:cucumber`

Joue avec [Cucumber](https://cucumber.io/) les spécifications exécutables des abilities, écrites en Gherkin dans les fichiers `*.ability.md`, contre des implémentations en mémoire.

### `pnpm storybook`

Lance [Storybook](https://storybook.js.org/) sur [http://localhost:6006](http://localhost:6006) : les pages et les composants dans leurs différents états.

### `pnpm test:stories`

Exécute toutes les stories dans Chromium, avec leurs interactions et l’analyse d’accessibilité. `pnpm test:interactions` n’exécute que les stories qui testent un comportement.

### `pnpm test:storybook-publie`

Ouvre dans Chromium chaque story du Storybook statique construit par `pnpm build-storybook`, tel qu’il est publié dans la documentation, et échoue si l’une d’elles ne s’affiche pas.

### `pnpm code:check`

Analyse statiquement le code source et applique les corrections automatiques de style et de syntaxe.

### `pnpm biome:ci`

Analyse statiquement le code source et affiche les erreurs de style et de syntaxe dans la console.

### `pnpm lint:architecture`

Vérifie les imports entre les modules et l’arborescence de `src`.

### `pnpm lint:structure`

Vérifie seulement l’arborescence et le nommage des fichiers de `src`, avec [alint](https://alint.org/) et les règles de `.alint.yml`.

### `pnpm lint:adr`

Vérifie le format des [décisions d’architecture](./docs/decisions/README.md).

### `pnpm docs:dev`

Génère le site de documentation et l’ouvre sur [http://localhost:4321](http://localhost:4321). Il faut [Graphviz](https://graphviz.org/) pour dessiner les graphes d’imports.

### `pnpm lint:commit`

Vérifie la syntaxe des commits réalisés depuis le dernier commit commun avec la branche `main`.

<h2 id="requirements">🤝 Exigences</h2>

### Branches

- **Toujours synchroniser avec**: Maintenez les branches à jour via un rebase pour garder un historique linéaire.
- **Utiliser des préfixes conventionnels**: Lors de la création d’une branche, utilisez un préfixe adapté : `build/`, `chore/`, `ci/`, `docs/`, `feat/`, `fix/`, `perf/`, `refactor/`, `revert/`, `style/` ou `test/`. Voir la [Conventional Commits cheat sheet](https://kapeli.com/cheat_sheets/Conventional_Commits.docset/Contents/Resources/Documents/index) pour plus de détails.

### Commits

- **Respecter la spécification des Commits Conventionnels** : Tous les messages de commit doivent suivre la spécification des [Commits Conventionnels](https://www.conventionalcommits.org/fr).
- **Laisser passer les hooks** : au commit, Biome, les ADR modifiés, l’architecture et la recherche de secrets ; au push, l’absence de commits de fusion, Biome, l’architecture et les types. Ne jamais les contourner (`--no-verify`).
- **Signer les commits** : Les commits doivent être signés avec une clé GPG. Voir [About commit signature verification](https://docs.github.com/en/authentication/managing-commit-signature-verification/about-commit-signature-verification) pour l’activer.

### Étapes de création d'une nouvelle fonctionnalité

1. **Créer une branche** : `git checkout -b feat/ma-fonction-geniale`
2. **Commiter vos changements** : `git commit -m "feat: ajout d'une fonctionnalité géniale"`
3. **Pousser la branche** : `git push origin feat/ma-fonction-geniale`
4. **Créer une Pull Request** : Une fois poussée, ouvrez une PR vers la branche `main` et décrivez vos changements. Son titre suit les Commits Conventionnels : la PR est fusionnée en un seul commit, qui le reprend

### Conventions et décisions

L’architecture et les conventions de code sont décrites dans [AGENTS.md](./AGENTS.md). Les décisions structurantes sont consignées dans les [ADR](./docs/decisions/README.md).

<h2 id="built-with">🏗️ Technologies utilisées</h2>

### Langages & Frameworks

- [TypeScript](https://www.typescriptlang.org/) : langage principal, surcouche statique à JavaScript
- [React](https://react.dev/) : bibliothèque JavaScript déclarative pour construire des interfaces utilisateur
- [Next.js](https://nextjs.org/): framework construit sur React pour créer des applications web full-stack

### Outils

- [Vitest](https://vitest.dev/) : framework de tests unitaires
- [Storybook](https://storybook.js.org/) : stories des pages et des composants, exécutées par Vitest dans un navigateur
- [Biome](https://biomejs.dev/) : analyseur statique et formateur code
- [Husky](https://typicode.github.io/husky/#/) : exécute des scripts git automatiques
- [Commitlint](https://github.com/conventional-changelog/commitlint): vérifie que les messages de commits respectent bien la spécification des [Commits Conventionnels](https://www.conventionalcommits.org/fr)
- [Lint-staged](https://github.com/okonet/lint-staged): applique les linters aux fichiers stagés dans Git
- [alint](https://alint.org/) : vérifie l’arborescence et le nommage des fichiers

### Intégration continue

- [GitHub Actions](https://docs.github.com/en/actions): outil d’intégration et de déploiement continu de GitHub
  - L'exécution des workflows est disponible sous [l'onglet Actions](https://github.com/anct-cartographie-nationale/cartographie/actions)
- Secrets (dans Settings > Secrets and variables > Actions) :
  - `INCLUSION_NUMERIQUE_API_TOKEN`: Token d’authentification pour l’API ANCT DataSpace
  - `CACHE_RESET_TOKEN`: Token Bearer pour l’endpoint `POST /api/cache/reset`, permet de déclencher le rechargement du cache des lieux en mémoire après une mise à jour des données
- Workflows:
  - [CI](./.github/workflows/ci.yml): Exécuté à chaque push sur une branche avec préfixe conventionnel, sur `main` et dans la file de fusion. Vérifie la qualité avant fusion dans la branche `main`. Si la branche touche `infrastructure/`, publie le plan OpenTofu dans le résumé du run. Sur `main`, mesure aussi la couverture des tests et publie la [documentation](https://anct-cartographie-nationale.github.io/cartographie/) sur GitHub Pages, sans effet sur le déploiement
  - [Tests de mutation](./.github/workflows/mutation.yml): Chaque nuit, mute tout le code pur testé et publie les mutants survivants. Sur une PR, la CI ne mute que les fichiers modifiés par la branche
  - [Preview](./.github/workflows/preview.yml): Déploie la branche d’une PR qui porte le label `preview` dans un environnement à part, et le détruit quand le label est retiré ou la PR fermée
  - [Failles de Node.js](./.github/workflows/node-vulnerabilities.yml): Chaque jour, et sur une PR qui change le `Dockerfile`, compare la version de Node.js de l’image à la base de failles de Node.js avec [is-my-node-vulnerable](https://github.com/nodejs/is-my-node-vulnerable), et échoue si elle est vulnérable ou en fin de vie. GitHub prévient par e-mail l’auteur du dernier changement de son planning
  - [Titre de PR](./.github/workflows/pr-title.yml): Vérifie que le titre d’une PR suit les Commits Conventionnels, puisqu’il devient le message du commit de fusion
  - [Publication et déploiement](./.github/workflows/release.yml): Exécuté à chaque fusion dans la branche `main`, une seule exécution à la fois
    1. `semantic-release` déduit la version des commits, met à jour `package.json`, le changelog et la documentation, publie le web component sur npm, puis pousse le commit et le tag de la version
    2. L’application est construite depuis ce tag, ou depuis le commit fusionné s’il n’y a pas de nouvelle version, puis déployée sur Scaleway avec OpenTofu. Si le plan change l’infrastructure, et pas seulement l’image, le déploiement attend une approbation dans l’environnement GitHub `infrastructure-approval`
- L’étape de publication utilise une GitHub App, seule autorisée à pousser sur `main`. Le commit de la version est créé par l’API de GitHub, avec [ghcommit](https://github.com/planetscale/ghcommit) : GitHub le signe au nom de l’App. Son identifiant (variable `RELEASE_APP_CLIENT_ID`) et sa clé (secret `RELEASE_APP_PRIVATE_KEY`) sont dans l’environnement GitHub `release`, réservé à la branche `main`

### Dépendances

- [Renovate](https://docs.renovatebot.com), configuré dans [`renovate.json`](./renovate.json), propose chaque samedi les montées de paquets npm, d’actions GitHub, d’images Docker et d’OpenTofu. Ses PR passent toute la CI et se relisent comme les autres ; aucune n’est fusionnée automatiquement
- Une version publiée depuis moins de 15 jours est refusée, par Renovate comme par pnpm (`minimumReleaseAge` dans `pnpm-workspace.yaml`). Ne pas abaisser ce délai : un correctif de sécurité plus récent s’ajoute aux exclusions de ce fichier, pour sa seule version
- Les versions mineures et correctives de Node.js font exception : elles portent ses correctifs de sécurité, et Renovate les propose dans une PR à part, sans attendre

### Déploiement continu

- [Scaleway](https://www.scaleway.com/) : hébergement de l’application dans un conteneur serverless, voir [l’infrastructure](./infrastructure/README.md)

<h2 id="versioning">🏷️ Versionnage</h2>

Ce projet utilise la [Gestion sémantique de version 2.0.0](https://semver.org/lang/fr/) pour définir les versions, assurant un cycle de publication clair et une rétrocompatibilité.
