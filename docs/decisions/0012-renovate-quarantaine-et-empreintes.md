---
status: "accepted"
date: 2026-12-10
decision-makers:
  - Marc Gavanier
---

# Renovate propose les montées, après une quarantaine de 15 jours

## Context and Problem Statement

Dependabot ouvrait des PR de mise à jour qui ne déclenchaient pas la CI et
n'avaient pas accès à ses secrets. Elles étaient refermées, et les montées se
faisaient à la main, par vagues.

pnpm refusait déjà, depuis un an, d'installer une version trop récente, pour
limiter les attaques par la chaîne d'approvisionnement. Les actions GitHub et
les images Docker, elles, étaient désignées par
une étiquette, que leur mainteneur peut déplacer.

## Considered Options

- Renovate, avec quarantaine et empreintes (option retenue)
- Dependabot

## Decision Outcome

Option retenue : « Renovate, avec quarantaine et empreintes », parce qu'il
pousse sur des branches que la CI contrôle et qu'il tient à jour les empreintes
des actions et des images. Sa configuration est celle de la Coop de la médiation
numérique, adaptée.

### Une quarantaine de 15 jours

Une version publiée depuis moins de 15 jours est refusée, par Renovate comme par
pnpm. Ce délai ne s'abaisse pas. Quelques bibliothèques, publiées depuis leur CI
avec une attestation de provenance, y échappent. Un correctif
de sécurité plus récent s'ajoute aux exceptions, pour sa seule version.

### Node.js monte sans attendre, et un contrôle quotidien le vérifie

Aucune alerte ne signale à Renovate une faille de Node.js lui-même, reçu par une
image Docker. Ses versions mineures et correctives montent donc dans une PR à
part, sans quarantaine. Chaque jour, un workflow compare la version de l'image à
la base de failles de Node.js, et échoue si elle est vulnérable.

Le binaire de Node.js est copié depuis son image officielle dans une image
Alpine 3.23. Node.js ne publie plus d'image pour cette version d'Alpine, et les
suivantes ne permettent plus d'installer nginx avec ses modules Lua.

### Des empreintes plutôt que des étiquettes

Chaque action GitHub et chaque image Docker est désignée par l'empreinte exacte
de son contenu. Une étiquette déplacée n'a plus d'effet.

### Une PR par semaine, relue comme les autres

Les montées mineures arrivent ensemble, le samedi ; chaque montée majeure a sa
PR. Elles passent toute la CI, et aucune n'est fusionnée automatiquement.

### Une revue des dépendances dans la CI

La CI refuse une PR qui introduit une dépendance dont une faille critique est
connue.

### Consequences

- Good, because une montée proposée a passé toute la CI.
- Good, because une version piégée a le temps d'être retirée avant d'arriver.
- Bad, because une application tierce a le droit d'écrire sur les branches du
  dépôt.
- Bad, because un correctif de sécurité attend la fin de la quarantaine, sauf
  exception ajoutée à la main.

## Pros and Cons of the Options

### Dependabot

Il est intégré à GitHub, mais ses PR ne passaient pas la CI.

## More Information

### Où trouver le détail

- [Configuration de Renovate](../../renovate.json)
- [Quarantaine et exceptions de pnpm](../../pnpm-workspace.yaml)
- [Guide de contribution](../../CONTRIBUTING.md)

### Références

- [Renovate](https://docs.renovatebot.com/)
- [Quarantaine de pnpm](https://pnpm.io/settings#minimumreleaseage)

### Historique

- 2026-12-10, Marc Gavanier : rédaction initiale de l'ADR.
- 2026-12-16, Marc Gavanier : Node.js sort de la quarantaine, avec un contrôle
  quotidien de sa version, et se sépare de la version d'Alpine.
