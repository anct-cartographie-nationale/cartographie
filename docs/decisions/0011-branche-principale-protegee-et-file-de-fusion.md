---
status: "accepted"
date: 2026-12-10
decision-makers:
  - Marc Gavanier
---

# La branche principale est protégée, la fusion passe par une file

## Context and Problem Statement

Fusionner sur la branche principale met en production
([ADR-0010](./0010-release-automatique-et-deploiement-depuis-le-tag.md)), et le
numéro de version se déduit des messages de commit. Ce qui entre dans cette
branche doit donc être vérifié, et bien nommé.

La CI contrôlait les branches de travail, mais pas la branche principale, ni les
titres de PR. Les PR étaient fusionnées par rebase : chacun de leurs commits
arrivait tel quel.

## Considered Options

- Fusion en squash, par une file, avec des checks obligatoires (option retenue)
- Fusion par rebase

## Decision Outcome

Option retenue : « Fusion en squash, par une file, avec des checks
obligatoires ».

### Rien n'entre sans PR ni sans checks

Tout changement passe par une PR dont tous les checks sont au vert. Seule l'App
qui écrit le commit de release fait exception.

### Un commit par PR

Une PR est fusionnée en un seul commit, qui prend le titre de la PR pour
message. La CI vérifie donc que ce titre suit les Commits Conventionnels,
puisque c'est lui que lit la release.

### La file de fusion

Une PR prête entre dans une file. La CI y vérifie le résultat de la fusion, avec
les PR qui la précèdent, avant qu'il n'atteigne la branche principale.

### Des commits signés, un historique linéaire

Toutes les branches exigent des commits signés. Les branches de travail se
tiennent à jour par rebase, jamais par un commit de fusion. Seules les branches
aux préfixes connus peuvent être créées.

### Les mêmes contrôles en local

Un hook lance les contrôles rapides avant chaque push, pour ne pas les découvrir
dans la CI.

### Consequences

- Good, because ce qui part en production a passé tous les contrôles, dans
  l'état exact où il est fusionné.
- Good, because une PR correspond à un commit, et à une ligne du changelog.
- Bad, because les étapes d'une PR disparaissent de l'historique de la branche
  principale.
- Bad, because un check obligatoire qui change de nom bloque toutes les fusions
  tant que la protection n'est pas mise à jour.

### Confirmation

GitHub applique ces règles : il refuse un push direct, une fusion sans check, un
commit non signé ou une branche mal nommée.

## Pros and Cons of the Options

### Fusion par rebase

C'était l'usage précédent. Chaque commit d'une PR arrivait sur la branche
principale, sans que la CI ait vérifié les étapes intermédiaires.

## More Information

### Où trouver le détail

- [Workflow de CI](../../.github/workflows/ci.yml)
- [Contrôle des titres de PR](../../.github/workflows/pr-title.yml)
- [Guide de contribution](../../CONTRIBUTING.md)

### Références

- [ADR-0010 : La release est automatique, et le déploiement part de son tag](./0010-release-automatique-et-deploiement-depuis-le-tag.md)
- [File de fusion de GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue)

### Historique

- 2026-12-10, Marc Gavanier : rédaction initiale de l'ADR.
