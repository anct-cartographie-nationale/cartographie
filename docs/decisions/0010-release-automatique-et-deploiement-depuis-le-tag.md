---
status: "accepted"
date: 2026-12-10
decision-makers:
  - Marc Gavanier
---

# La release est automatique, et le déploiement part de son tag

## Context and Problem Statement

Chaque fusion sur la branche principale publie deux choses : le web component
sur npm et le site en production. Le site génère le code d'intégration du web
component, avec son numéro de version : les deux doivent concorder.

La release et le déploiement partaient en parallèle. Le site était construit
avant le commit de release, donc avec la version précédente, et proposait un
code en retard.

Ce commit de release est écrit directement sur la branche principale, ce qui
empêchait de la protéger. Créé par git dans la CI, il n'était pas signé : une
branche rebasée après une release le reprenait, et GitHub refusait le push.

## Considered Options

- Une release suivie du déploiement, avec un commit signé par l'API de GitHub
  (option retenue)
- Une release et un déploiement en parallèle, avec un commit créé par git

## Decision Outcome

Option retenue : « Une release suivie du déploiement, avec un commit signé par
l'API de GitHub ».

### La version se déduit des commits

semantic-release lit les Commits Conventionnels depuis la dernière version, en
déduit la suivante, met à jour le changelog et la documentation, et publie le
web component sur npm. Personne ne choisit ni n'écrit un numéro de version.

### Le déploiement attend la release et part de son tag

Le site déployé est celui du tag, ou celui du commit fusionné quand il n'y a pas
de nouvelle version. Il attend aussi que npm rende la version disponible, pour
ne jamais proposer un code qui pointe vers une version introuvable. Une seule
exécution a lieu à la fois.

### Une GitHub App écrit le commit de release

Une GitHub App propre au dépôt écrit ce commit, et elle seule. Sa clé n'est
accessible qu'aux exécutions de la branche principale.

### GitHub signe le commit

Le commit est créé par l'API de GitHub, qui signe elle-même les commits d'une
App. Il est refusé si la branche principale a bougé entre-temps.

### npm reconnaît le workflow, sans jeton

La publication sur npm s'appuie sur l'identité du workflow, éphémère et liée au
dépôt, plutôt que sur un jeton conservé dans les secrets. Chaque version porte
une attestation de provenance.

### Consequences

- Good, because le site propose toujours la version du web component qui vient
  d'être publiée.
- Good, because tous les commits de la branche principale sont signés, sans clé
  à conserver dans la CI.
- Good, because aucun jeton de publication n'est conservé.
- Bad, because un échec de la publication sur npm bloque le déploiement.
- Bad, because ce workflow ne tourne que sur la branche principale : il ne
  s'éprouve qu'à la fusion.

## Pros and Cons of the Options

### Une release et un déploiement en parallèle, avec un commit créé par git

C'était le fonctionnement précédent. Il était plus court, mais le site avait une
version de retard, et le commit n'était pas signé.

## More Information

### Où trouver le détail

- [Workflow de publication et de déploiement](../../.github/workflows/release.yml)
- [Configuration de semantic-release](../../release.config.cjs)
- [Guide de contribution](../../CONTRIBUTING.md)

### Références

- [semantic-release](https://semantic-release.gitbook.io/)
- [ghcommit](https://github.com/planetscale/ghcommit)
- [Publication de confiance sur npm](https://docs.npmjs.com/trusted-publishers)

### Historique

- 2026-12-10, Marc Gavanier : rédaction initiale de l'ADR.
