---
status: "accepted"
date: 2026-11-04
decision-makers:
  - Marc Gavanier
---

# L'adresse et la position recherchées sont admises dans l'URL

## Context and Problem Statement

La recherche d'une adresse mène à une page qui liste les lieux du plus proche au
plus loin. L'adresse et ses coordonnées sont dans l'URL de cette page : le lien
se partage, la pagination et le bouton Retour fonctionnent.

Cette URL est aussi lue par la mesure d'audience et par la remontée d'erreurs.
La première version de la page en retirait donc l'adresse et la position avant
tout envoi, au motif qu'une adresse recherchée peut être celle d'une personne.

## Considered Options

- Admettre l'adresse et la position dans l'URL, sans les masquer (option
  retenue)
- Les masquer partout où l'URL est envoyée

## Decision Outcome

Option retenue : « Admettre l'adresse et la position dans l'URL, sans les
masquer », parce qu'une adresse recherchée ne dit rien de la personne qui la
cherche tant qu'on ne sait pas de qui il s'agit. Elle n'est pas traitée comme
une donnée sensible.

### Les URL restent complètes

La mesure d'audience et la remontée d'erreurs reçoivent l'URL telle quelle. Le
code qui la masquait a disparu.

### Les adresses électroniques restent caviardées

Cette décision ne porte que sur l'adresse postale et la position. Les adresses
électroniques sont toujours caviardées avant d'être envoyées à Sentry
([ADR-0008](./0008-erreurs-dans-sentry-et-journaux-en-json.md)).

### Consequences

- Good, because un résultat de recherche se partage par son lien.
- Good, because il n'y a pas de code de masquage à tenir à jour à chaque nouvel
  usage de l'URL.
- Bad, because la décision repose sur l'absence de lien avec une personne : elle
  serait à revoir si le site en identifiait.

## Pros and Cons of the Options

### Les masquer partout où l'URL est envoyée

C'était le comportement de la première version. Il fallait reconnaître ces
paramètres dans chaque service qui reçoit une URL.

## More Information

### Où trouver le détail

- [Configuration de la télémétrie](../../src/configuration/telemetry)

### Références

- [ADR-0008 : Les erreurs vont dans Sentry, les journaux viennent de nginx et de pino](./0008-erreurs-dans-sentry-et-journaux-en-json.md)

### Historique

- 2026-12-10, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
