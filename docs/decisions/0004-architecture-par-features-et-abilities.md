---
status: "accepted"
date: 2026-12-15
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

## Decision Drivers

- Diminuer le couplage entre les parties du code, et augmenter la cohésion de
  chacune.
- Rendre des parties du code indépendantes, pour que des personnes et des agents
  travaillent en parallèle sans se gêner.
- Montrer le domaine et les intentions plutôt que la technique : l'arborescence
  dit ce que fait l'application, ce qui aide à s'y retrouver.

## Considered Options

- Des features découpées en abilities (option retenue)
- Des features découpées en cas d'usage

## Decision Outcome

Option retenue : « Des features découpées en abilities ». Une feature est une
capacité métier autonome ; une ability est un comportement de cette feature, par
exemple afficher la liste des lieux ou en exporter le contenu.

### Une feature n'en importe pas une autre

Une feature ne dépend ni d'une autre feature, ni des points d'entrée. Ce qui
sert à plusieurs features se place dans la bibliothèque de son sujet : il n'y a
pas de dossier pour le code partagé. Quand une feature affiche un composant d'une
autre, elle déclare ce qu'elle attend, et le point d'entrée le lui fournit.

### Une ability n'en importe pas une autre

Au sein d'une feature, une ability n'importe aucune autre. Ce que deux abilities
partagent remonte à la racine de la feature, qui n'importe jamais une ability.

### Une ability sépare ses décisions, ses moyens et son affichage

Une ability porte le nom d'une intention et sa spécification. Elle range à part
ses règles et les ports dont elles ont besoin, les implémentations de ces ports,
un dossier par technique, ses contrats d'entrée, et son interface, un dossier par
rôle. L'interface ne connaît pas les implémentations : elle les reçoit des points
d'entrée.

C'est la structure de la Coop de la médiation numérique : qui connaît l'un des
deux dépôts se repère dans l'autre.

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
- Good, because deux abilities se modifient en parallèle sans toucher aux mêmes
  fichiers.
- Good, because on trouve le code d'un comportement en partant de son nom.
- Good, because une implémentation se remplace sans toucher à l'interface, et une
  page s'affiche sans serveur avec des implémentations en mémoire.
- Bad, because un besoin commun à deux features demande de remonter du code dans
  une bibliothèque.
- Bad, because les points d'entrée assemblent plus de pièces, et les chemins des
  imports sont plus longs.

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
- [Règles d'arborescence](../../.alint.yml)
- [Features](../../src/features)

### Références

- [ADR-0003 : Le web component et le site sont construits à partir du même code](./0003-web-component-et-site-depuis-le-meme-code.md)
- [dependency-cruiser](https://github.com/sverweij/dependency-cruiser)
- [La même architecture dans la Coop de la médiation numérique](https://github.com/inclusion-numerique/coop-mediation-numerique/blob/main/docs/decisions/0004-architecture-par-features-et-abilities.md)
- [Screaming Architecture, Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html)

### Historique

- 2026-12-10, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
- 2026-12-14, Marc Gavanier : ajout des raisons de la décision.
- 2026-12-15, Marc Gavanier : structure d'une ability alignée sur la Coop, et fin
  du code partagé entre features.
