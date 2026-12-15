---
status: "accepted"
date: 2025-10-03
decision-makers:
  - Marc Gavanier
---

# La carte est réactive, par des flux RxJS

## Context and Problem Statement

La carte affiche des milliers de lieux. Ce qu'elle montre dépend à chaque
instant de sa position, de son zoom, des filtres, et du lieu survolé dans la
liste. Charger tous les lieux d'un coup n'est pas nécessaire : seuls ceux de la
zone visible comptent.

Plusieurs composants éloignés les uns des autres dans la page, la carte, ses
contrôles, la recherche et la liste, partagent cet état.

## Decision Drivers

- Ne pas lier l'état au framework : l'état de React ne vit que dans React, et
  s'en défaire après coup demande de réécrire les composants qui le tiennent.
- Gérer la réactivité, pas seulement l'état : combiner des informations, en
  filtrer, en espacer, annuler une demande devenue inutile.
- Ne pas imposer de structure au reste du code.

## Considered Options

- Des flux RxJS (option retenue)
- Un état impératif, tenu dans les composants
- Une bibliothèque de store

## Decision Outcome

Option retenue : « Des flux RxJS ». L'état de la carte vit dans des flux, et la
vue en découle : les composants s'abonnent, ils ne se commandent pas entre eux.

### Un flux par information

Le zoom, la zone visible, les filtres et le lieu survolé ont chacun leur flux.
Ce que la carte affiche se calcule en les combinant. Un composant publie une
information dans son flux sans savoir qui l'écoute.

### Les lieux se chargent par zones

La zone visible est découpée en zones fixes. Seules celles qui ne sont pas déjà
en mémoire sont demandées au serveur, et les lieux apparaissent au fur et à
mesure. Les zones les plus anciennes sont oubliées quand la mémoire se remplit.

### Les effets passent par l'abonnement

Un composant qui doit agir sur la carte, par exemple la recadrer, s'abonne à un
flux pour la durée de sa présence à l'écran. Il n'y a pas d'état impératif tenu
à côté des flux.

### Consequences

- Good, because la carte et la liste partagent leur état sans se connaître.
- Good, because déplacer la carte ne redemande pas les lieux déjà reçus.
- Good, because un flux se teste en lisant les valeurs qu'il émet, sans afficher
  de carte.
- Bad, because RxJS s'ajoute à ce qu'il faut connaître pour modifier la carte.
- Bad, because ces flux vivent en dehors de React : leur abonnement doit suivre
  la vie du composant.

## Pros and Cons of the Options

### Un état impératif, tenu dans les composants

Chaque composant garderait sa part de l'état et la mettrait à jour par des
effets. La vue ne se déduirait plus des données d'entrée, et il faudrait
synchroniser la carte et la liste à la main.

### Une bibliothèque de store

Un store centralise l'état et en fait une source unique. Mais il ne gère que
l'état, pas son évolution dans le temps, et la plupart imposent leur structure à
tout le code qui s'en sert : actions, réducteurs ou fournisseurs.

## More Information

### Où trouver le détail

- [Flux de la carte](../../src/libraries/map/streams)
- [Flux des lieux](../../src/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/implementations/rxjs)
- [Abonnement dans les composants](../../src/libraries/reactivity)

### Références

- [RxJS](https://rxjs.dev/)

### Historique

- 2026-12-10, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
- 2026-12-14, Marc Gavanier : ajout des raisons de la décision.
