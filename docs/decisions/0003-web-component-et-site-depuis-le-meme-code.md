---
status: "accepted"
date: 2026-01-15
decision-makers:
  - Marc Gavanier
---

# Le web component et le site sont construits à partir du même code

## Context and Problem Statement

La cartographie est un site, mais aussi un composant que les territoires
intègrent dans leurs propres pages. Les deux doivent montrer la même carte, les
mêmes listes et les mêmes fiches.

Le site repose sur Next.js : ses pages, ses liens et sa navigation en dépendent.
Le web component tourne dans une page étrangère, sans Next.js, sans serveur à
lui, et avec une configuration donnée par la page qui l'accueille.

## Decision Drivers

- Écrire chaque feature une seule fois, pour les deux assemblages.
- Rester dans un code fonctionnel : des fonctions, pas de classes ni de
  décorateurs.
- Ne pas dépendre de React pour fournir une dépendance : un fichier TypeScript
  sans React doit pouvoir en consommer une.

## Considered Options

- Substitution de fichiers et injection de dépendances (option retenue)
- Remplacer la navigation de Next.js par du JavaScript natif
- Injecter les dépendances par les contextes de React
- Injecter les dépendances par un conteneur à classes et décorateurs

## Decision Outcome

Option retenue : « Substitution de fichiers et injection de dépendances ». Les
features sont écrites une fois. Le site et le web component sont deux
assemblages, qui ont chacun leurs pages et leurs routes, mais la même interface.

### Ce qui dépend de Next.js se remplace à la construction

Le code n'importe pas directement les liens et la navigation de Next.js : il
passe par une façade. Quand le web component se construit, chaque fichier de
façade qui a un jumeau pour le web component est remplacé par lui. La
substitution ne coûte rien à l'exécution, et rien de ce qui est propre à Next.js
n'entre dans le composant publié.

### Ce qui change de valeur s'injecte

L'adresse de l'API, la position de départ, le filtre de territoire, la mesure
d'audience ou le rapporteur d'erreurs sont des dépendances injectées. Le site
les fournit depuis son environnement, le web component depuis les attributs de
sa balise. Chaque dépendance a une clé typée, que le code consomme sans savoir
qui l'a fournie.

### L'injection passe par piqure

piqure est une bibliothèque très simple : une clé typée, une fonction pour
fournir une valeur, une autre pour la lire. Elle ne demande ni classe, ni
décorateur, ni composant React.

### Choisir entre les deux

La substitution sert à ce qui est appelé partout et ne change qu'avec
l'assemblage. L'injection sert à ce qui se décide à l'exécution.

### Consequences

- Good, because une fonctionnalité écrite pour le site existe aussi dans le web
  component.
- Good, because le composant publié ne contient pas Next.js.
- Good, because une feature ne sait pas si elle tourne dans le site ou dans le
  web component.
- Bad, because un import malheureux fait entrer du code de serveur dans le
  composant publié, et cela ne se voit qu'à son chargement dans un navigateur.
- Bad, because les routes existent en double, une fois par assemblage.

### Confirmation

La CI construit le web component à chaque PR. Des tests de bout en bout le
chargent dans une page.

## Pros and Cons of the Options

### Remplacer la navigation de Next.js par du JavaScript natif

C'est ce qui a été essayé en premier : les composants lisaient l'adresse de la
page et posaient des liens ordinaires. La façade l'a remplacé une semaine plus
tard, et le web component a reçu son propre routeur.

### Injecter les dépendances par les contextes de React

Un contexte ne se lit que dans un composant React. Une fonction qui prépare des
données ou appelle l'API ne pourrait pas s'en servir, et l'injection dépendrait
du framework.

### Injecter les dépendances par un conteneur à classes et décorateurs

C'est la forme la plus répandue, avec `@inject` et des services en classes. Elle
impose ce style à tout le code qui reçoit une dépendance, alors que le code de la
cartographie est fait de fonctions.

## More Information

### Où trouver le détail

- [Façades de Next.js](../../src/libraries/nextjs/shim)
- [Assemblage du web component](../../src/web-components)
- [Conteneur d'injection](../../src/libraries/injection)
- [Valeurs fournies par le site](../../src/app/config.provider.tsx)
- [Guide d'intégration par web component](../integration-web-component.md)

### Références

- [piqure](https://github.com/Gnuk/piqure)
- [TanStack Router](https://tanstack.com/router)

### Historique

- 2026-12-10, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
- 2026-12-14, Marc Gavanier : ajout des raisons de la décision.
