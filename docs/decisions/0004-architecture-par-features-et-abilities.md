---
status: "accepted"
date: 2026-03-06
decision-makers:
  - Marc Gavanier
---

# Architecture par features et abilities

## Context and Problem Statement

Le code des features était découpé en cas d'usage, et une partie de ce qu'elles
partagent, la carte, la recherche d'adresse ou les collectivités, vivait dans
l'une d'elles. Rien n'empêchait une feature d'en importer une autre.

Le site et le web component assemblent les mêmes features
([ADR-0003](./0003-web-component-et-site-depuis-le-meme-code.md)) : elles ne
peuvent donc dépendre d'aucun des deux.

## Considered Options

- Des features découpées en abilities (option retenue)
- Des features découpées en cas d'usage

## Decision Outcome

Option retenue : « Des features découpées en abilities ». Une feature est une
capacité métier autonome ; une ability est un comportement de cette feature, par
exemple afficher la liste des lieux ou en exporter le contenu.

### Une feature n'en importe pas une autre

Une feature ne dépend ni d'une autre feature, ni des points d'entrée. Ce qui
sert à plusieurs features se place dans une bibliothèque, s'il est technique, ou
dans le code partagé, s'il est propre à la cartographie.

### Une ability n'en importe pas une autre

Au sein d'une feature, une ability n'utilise d'une autre que son interface. Dans
une ability, la lecture des données, leur mise en forme et l'affichage sont
séparés.

### Les points d'entrée composent

Les pages du site et celles du web component assemblent les features. Deux
points d'entrée ne s'importent pas entre eux.

### Les bibliothèques déclarent leurs dépendances

Une bibliothèque n'importe une autre bibliothèque que si cette dépendance est
déclarée, et jamais une feature.

### Consequences

- Good, because une feature se lit, se modifie ou se supprime sans toucher aux
  autres.
- Good, because les mêmes features servent au site et au web component.
- Bad, because un besoin commun à deux features demande de remonter du code dans
  une bibliothèque ou dans le code partagé.

### Confirmation

Deux outils contrôlent l'architecture avant chaque commit et dans la CI : l'un
vérifie les imports, l'autre l'arborescence.

## Pros and Cons of the Options

### Des features découpées en cas d'usage

C'était le découpage précédent. Il a été renommé et complété par des règles
vérifiées.

## More Information

### Où trouver le détail

- [Règles d'imports](../../.dependency-cruiser.cjs)
- [Règles d'arborescence](../../.folderslintrc)
- [Features](../../src/features)

### Références

- [ADR-0003 : Le web component et le site sont construits à partir du même code](./0003-web-component-et-site-depuis-le-meme-code.md)
- [dependency-cruiser](https://github.com/sverweij/dependency-cruiser)

### Historique

- 2026-12-10, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
