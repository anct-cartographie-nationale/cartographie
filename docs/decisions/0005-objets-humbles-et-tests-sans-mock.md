---
status: "accepted"
date: 2026-03-06
decision-makers:
  - Marc Gavanier
---

# Objets humbles et tests sans mock

## Context and Problem Statement

La cartographie est surtout de l'affichage : des composants React qui montrent
des lieux. Les règles qui peuvent se tromper, filtrer, trier, calculer une
distance, traduire des horaires, sont peu nombreuses mais importantes.

Il fallait dire ce qui se teste, et comment.

## Considered Options

- Extraire la logique et ne tester qu'elle, sans mock (option retenue)
- Tester aussi les composants React

## Decision Outcome

Option retenue : « Extraire la logique et ne tester qu'elle, sans mock ». Un
composant est un objet humble : il reçoit des valeurs et les affiche. Toute
logique en sort, dans des fonctions pures, et ce sont elles qui sont testées.

### Un test unitaire porte sur une fonction pure

Un test donne des valeurs et vérifie le résultat. Il ne remplace aucun module et
n'espionne aucun appel. Si une logique ne peut pas se tester ainsi, c'est
qu'elle n'est pas encore extraite ; si elle ne peut pas l'être, elle ne se teste
pas à ce niveau.

### Un composant ne se teste pas seul

Un test de composant recopierait son balisage sans rien vérifier de plus. Un
composant n'aurait de test que s'il portait une condition complexe qui ne peut
pas s'extraire.

### Les parcours se testent de bout en bout

Les pages, les routes et le web component sont testés dans un navigateur, sur
l'application complète. Les protections placées devant elle sont testées sur
l'image qui part en production.

### Consequences

- Good, because un changement de structure qui ne change pas le résultat ne
  casse aucun test.
- Good, because les tests unitaires restent rapides.
- Bad, because ce qui reste dans un composant ou un effet n'est vérifié que par
  les parcours de bout en bout.
- Bad, because ces parcours lisent les vraies données : ils dépendent de la
  disponibilité de l'API.

## Pros and Cons of the Options

### Tester aussi les composants React

Ces tests répéteraient la structure de la page. La logique qu'ils pourraient
atteindre est déjà testée là où elle est extraite.

## More Information

### Où trouver le détail

- [Consignes pour les agents et conventions de test](../../AGENTS.md)

### Références

- [Humble Object, Martin Fowler](https://martinfowler.com/bliki/HumbleObject.html)

### Historique

- 2026-12-10, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
