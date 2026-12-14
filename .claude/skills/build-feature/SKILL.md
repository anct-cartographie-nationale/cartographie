---
name: build-feature
description: >-
  Construire une feature ENTIÈRE au standard du dépôt, verticalement, ability par ability. Découpe la
  feature en comportements, les ordonne, modélise le domaine partagé (domain-modeler), puis enchaîne
  /build-ability sur chacun, et finit par un audit. À lancer pour une nouvelle feature, ou pour en
  remplacer une existante de bout en bout.
---

# /build-feature : construction verticale d'une feature complète

Tu orchestres la construction d'une feature de bout en bout. **Une ability = une PR.** L'essentiel est
délégué à `/build-ability` ; ce skill gère le **découpage, l'ordre, le domaine partagé et la fin**.

Argument : le **nom de la feature**. Référentiel : `.claude/conventions/feature-architecture.md` ;
le pourquoi : ADR-0003 (web component et site depuis le même code) et ADR-0004 (features et
abilities), dans `docs/decisions/`.

## Points d'arrêt humains (PR-2)

- **A. Après le découpage** : valider la liste des abilities et leur ordre.
- **B. Modèle de domaine** : valider la proposition de `domain-modeler`.
- Plus les arrêts propres à chaque `/build-ability`.

## Étapes

1. **Délimiter.** Une feature est une capacité métier autonome (ADR-0004). Vérifier qu'elle ne
   recouvre pas une feature existante de `src/features` : si oui, l'étendre plutôt que d'en créer une.
   Ce qui servirait à plusieurs features va dans `libraries/` (technique) ou `shared/` (propre à la
   cartographie) (AR-4). Dire si elle vit sur le site seulement, ou aussi dans le web component.
2. **Découper.** Lister les comportements, un par ability, nommés par leur intention (ST-10). Fixer
   l'**ordre** : le plus petit et le plus clair d'abord, une lecture avant ce qui en dépend. En cas de
   remplacement, repérer l'ancien code et **tous** ses consommateurs (`src`, `.storybook`,
   `.storybook-wc`, `playwright.fixtures.ts`). **Attendre (A).**
3. **Modéliser le domaine partagé.** Lancer **`domain-modeler`** une fois pour la feature, présenter,
   trancher les questions ouvertes, **attendre (B)**. Puis créer `domain/` (schémas, fonctions pures,
   ports, tests à 100 %) et `injection/` pour les clés partagées par les abilities.
4. **Enchaîner `/build-ability`** sur chaque ability, dans l'ordre : scénario, implémentation,
   branchement sur les deux assemblages, stories, auto-revue, gate, PR. En cas de remplacement :
   coexistence, rien supprimé sans remplaçant branché (PR-3).
5. **Finir.** Supprimer le code devenu mort (vérifier d'abord que plus rien ne l'importe ;
   dependency-cruiser refuse les orphelins), puis lancer **`/audit-feature`**, en visant 0 résidu
   réel. Un retour récurrent nouveau s'ajoute au référentiel.

## Garde-fous

- Chaque PR est déployable, la production reste intacte, les tests existants restent verts (PR-1).
- Pas de dépendance entre features (AR-1) : clé partagée et injection depuis les points d'entrée.
- Toute clé ajoutée est fournie sur le site, dans le web component et dans les stories (AR-6).
