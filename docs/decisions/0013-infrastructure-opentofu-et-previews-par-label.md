---
status: "accepted"
date: 2026-12-17
decision-makers:
  - Marc Gavanier
---

# L'infrastructure est décrite avec OpenTofu, et chaque PR peut avoir sa preview

## Context and Problem Statement

La cartographie tourne chez Scaleway : un conteneur serverless derrière nginx,
un bucket pour les fichiers statiques et un registre d'images. Son domaine
public est un CNAME vers l'adresse que Scaleway génère pour le conteneur, dans
une zone DNS que l'équipe ne gère pas : recréer le conteneur coupe le site.

Une seule personne développe et opère l'application. Une modification doit
pouvoir se voir en fonctionnement avant sa fusion, sans environnement permanent
à entretenir à côté de la production.

## Considered Options

- Infrastructure en HCL avec OpenTofu, previews par label (option retenue)
- Infrastructure en TypeScript avec Pulumi
- Infrastructure en HCL avec Terraform
- Un environnement de recette permanent

## Decision Outcome

Option retenue : « Infrastructure en HCL avec OpenTofu, previews par label ».

### L'état vit chez l'hébergeur

L'état d'OpenTofu est dans un bucket Scaleway privé, versionné et chiffré, du
projet de la cartographie, avec un verrou par fichier. Il ne dépend d'aucun
compte personnel ni d'aucun service tiers.

### Un plan se relit avant d'être appliqué

Chaque PR qui touche l'infrastructure publie son plan. Le déploiement refuse
tout plan qui détruit une ressource, ou qui en crée une en production alors
qu'elle existe déjà ; les ressources de production sont aussi protégées contre
la destruction dans le code. Le plan qui décide d'une approbation est calculé
avec l'image déjà déployée : s'il change autre chose, le déploiement attend une
approbation humaine.

### Les mêmes workflows servent à la production et aux previews

Construction, plan et déploiement sont des workflows réutilisables, paramétrés
par l'environnement. Un déploiement envoie les fichiers statiques avant le
conteneur, puis attend que celui-ci réponde. Une sonde de démarrage empêche de
lui envoyer du trafic avant que les lieux soient chargés.

### Un label crée une preview, le retirer la détruit

Le label `preview` sur une PR déploie sa branche dans un environnement à part,
nommé d'après la branche. Une preview lit les données de production sans les
modifier, n'envoie pas d'e-mail, ne mesure pas l'audience et n'est pas
indexée. Retirer le label ou fermer la PR détruit son infrastructure, son état,
son image et ses déploiements GitHub. Les previews partagent un seul
environnement GitHub, ce qui évite d'avoir à en supprimer un par branche.

### Consequences

- Good, because une modification se voit en fonctionnement avant la fusion,
  sans environnement permanent.
- Good, because un changement d'infrastructure ne passe pas sans relecture du
  plan.
- Good, because l'outil est libre et la description de l'infrastructure suit le
  format standard du fournisseur Scaleway.
- Bad, because une preview n'éprouve pas l'envoi d'e-mails.
- Bad, because GitHub ne montre comme actif que le dernier déploiement, toutes
  previews confondues.
- Bad, because une preview démarre à froid : sa première page met quelques
  secondes à répondre.

### Confirmation

La CI publie le plan de chaque PR qui touche l'infrastructure, et une preview
d'essai a été créée puis détruite de bout en bout.

## Pros and Cons of the Options

### Infrastructure en TypeScript avec Pulumi

Le code de l'infrastructure serait dans le langage de l'application. Mais l'état
vit par défaut dans Pulumi Cloud, un service tiers, et le fournisseur Scaleway
pour Pulumi est un portage communautaire du fournisseur Terraform.

### Infrastructure en HCL avec Terraform

Même langage et mêmes fournisseurs qu'OpenTofu, mais sous une licence qui n'est
plus libre.

### Un environnement de recette permanent

Il coûte en continu, dérive de la production, et ne montre qu'une branche à la
fois.

## More Information

### Où trouver le détail

- [Infrastructure et previews](../../infrastructure/README.md)
- [Déploiement](../../.github/workflows/deploy.reusable.yml)
- [Previews](../../.github/workflows/preview.yml)
- [Destruction d'une preview](../../.github/workflows/remove-preview.yml)

### Références

- [OpenTofu](https://opentofu.org)
- [Fournisseur Scaleway](https://search.opentofu.org/provider/scaleway/scaleway/latest)
- [La même décision pour la Coop de la médiation numérique](https://github.com/inclusion-numerique/coop-mediation-numerique/blob/main/docs/decisions/0015-ci-github-actions-et-opentofu.md)

### Historique

- 2026-12-14, Marc Gavanier : rédaction de l'ADR.
- 2026-12-17, Marc Gavanier : révision, environnement GitHub partagé entre les
  previews.
