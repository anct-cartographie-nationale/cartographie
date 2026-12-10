# Infrastructure

L'infrastructure de la Cartographie est décrite en HCL et déployée avec [OpenTofu](https://opentofu.org) sur [Scaleway](https://www.scaleway.com), avec le [fournisseur Scaleway](https://search.opentofu.org/provider/scaleway/scaleway/latest).

- [Ressources](#ressources)
- [État](#état)
- [Déploiement](#déploiement)
- [Lire un plan en local](#lire-un-plan-en-local)
- [Basculer de Pulumi à OpenTofu](#basculer-de-pulumi-à-opentofu)

## Ressources

| Fichier                                     | Contenu                                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| `container.tf`                              | Espace de noms et conteneur serverless, avec ses variables d'environnement           |
| `registry.tf`                               | Registre d'images, en production seulement                                           |
| `static.tf`                                 | Bucket public des fichiers statiques                                                 |
| `imports.tf`                                | Adoption des ressources créées par Pulumi, à supprimer après la bascule              |
| `locals.tf`                                 | Noms et réglages propres à chaque environnement                                      |
| `variables.tf`, `outputs.tf`, `versions.tf` | Entrées, sorties, versions et stockage de l'état                                     |
| `nginx/`                                    | Configuration de nginx et de CrowdSec dans l'image, et ses tests (`pnpm test:infra`) |

**Ne jamais recréer le conteneur ni son espace de noms.** `cartographie.societenumerique.gouv.fr` est un CNAME vers l'adresse que Scaleway génère pour le conteneur, dans une zone DNS que nous ne gérons pas. Une nouvelle adresse coupe le site jusqu'à ce que le CNAME soit corrigé par un tiers. Changer leur nom, leur région ou leur projet les recrée. Deux protections s'y opposent :

- `prevent_destroy` sur l'espace de noms, le conteneur, le registre et le bucket de production. Il ne protège plus une ressource dont le bloc est retiré du code ;
- `.github/scripts/infrastructure-plan.sh`, en CI et au déploiement, refuse tout plan qui détruit une ressource, ou qui crée en production une ressource qui y existe déjà.

Une destruction voulue se fait donc depuis un poste, après lecture du plan.

La variable `namespace` choisit l'environnement. Le modèle permet les previews, mais aucun workflow ne les déploie encore.

|                              | Production (`main`)                        | Preview (nom de la branche)        |
| ---------------------------- | ------------------------------------------ | ---------------------------------- |
| Noms                         | `cartographie-prod-...`                    | `cartographie-<namespace>-...`     |
| Instances                    | 1 à 5                                      | 0 à 1                              |
| Adresse                      | Domaine public en CNAME                    | Domaine généré par Scaleway        |
| E-mails                      | Brevo, mot de passe dans le Secret Manager | Serveur de test (`SMTP_PREVIEW_*`) |
| Bucket de fichiers statiques | Protégé                                    | Détruit avec son contenu           |
| Registre                     | Le sien                                    | Celui de la production             |

Une preview construit son application avec `NEXT_ASSET_PREFIX` égal à la sortie `asset_prefix`, prévisible avant la construction. Son bucket doit exister avant l'envoi des fichiers, donc avant le conteneur : un premier `apply` limité à `-target=scaleway_object_bucket_acl.assets` le crée.

Le bucket garde l'attribut `acl`, pourtant déprécié. Le fournisseur ne sait pas lire l'ACL d'un bucket importé et appliquerait sa valeur par défaut, `private`, sur un bucket qui est public.

## État

L'état est dans le bucket `cartographie-nationale-terraform-state`, sous la clé `cartographie-<namespace>.tfstate`. Ce bucket, privé et versionné, se crée à la main, car il doit exister avant OpenTofu.

**Verrou.** `use_lockfile` est actif. Scaleway annonce depuis le 26 mai 2026 les écritures conditionnelles et le verrou d'état ([journal des versions](https://github.com/scaleway/docs-content/blob/main/changelog/may2026/2026-05-26-object-storage-added-conditional-writes-and-terraform-s.mdx)), et la documentation du fournisseur recommande `use_lockfile` ([guide](https://github.com/scaleway/terraform-provider-scaleway/blob/v2.89.0/docs/guides/backend_guide.md)). Après un déploiement interrompu, un verrou peut rester : `tofu force-unlock <identifiant>`, une fois certain qu'aucun déploiement ne tourne.

## Déploiement

À chaque fusion dans `main`, le job `Build and Deploy` de `release.yml` :

1. attend que la version soit disponible sur npm et se place sur son tag ;
2. construit l'application, puis l'image, et pousse celle-ci dans le registre ;
3. envoie les fichiers statiques dans le bucket, **avant** le conteneur : une nouvelle page ne doit jamais demander un fichier absent ;
4. planifie, refuse un plan dangereux, puis applique le plan lu.

Sur une branche qui touche `infrastructure/`, le job `Infrastructure plan` de `ci.yml` publie le plan dans le résumé du run. Il ne prend pas le verrou, pour ne pas bloquer un déploiement.

Pulumi resynchronisait aussi les sources de données Grafana, mais seulement quand l'adresse du conteneur changeait, donc jamais depuis sa création. Cet appel a disparu. S'il manque une source dans Grafana, il se refait à la main : `POST https://api.scaleway.com/cockpit/v1/grafana/sync-data-sources`, avec l'en-tête `X-Auth-Token` et le corps `{"project_id": "..."}`.

## Lire un plan en local

Il faut OpenTofu, dans la version de `versions.tf`. Copier `.env.example` en `.env` et le remplir : les variables `AWS_*` prennent les mêmes valeurs que `SCW_ACCESS_KEY` et `SCW_SECRET_KEY`.

```bash
set -a; source infrastructure/.env; set +a
tofu -chdir=infrastructure init -backend-config="key=cartographie-main.tfstate"
tofu -chdir=infrastructure plan -lock=false
```

## Basculer de Pulumi à OpenTofu

Ne jamais lancer `pulumi destroy`, qui supprimerait la production. Ne pas fusionner d'autre PR entre les étapes 4 et 7.

### 1. Relever les identifiants

| Donnée                | Où, dans la console Scaleway (projet de la Cartographie, région Paris)                       |
| --------------------- | -------------------------------------------------------------------------------------------- |
| `container_namespace` | Serverless, Containers, espace de noms `cartographie-prod-app-container-namespace`, réglages |
| `container`           | Dans cet espace de noms, conteneur `cartographie-prod-app-container`, réglages               |
| `registry_namespace`  | Container Registry, `cartographie-prod-app-image-registry-namespace`, réglages               |

Ce sont des UUID, sans la région. Le bucket et son ACL s'importent par leur nom. Relever aussi, pour comparer avec le plan et pour un retour arrière :

- l'adresse générée du conteneur, qui doit rester la même ;
- l'image déployée, avec son étiquette ;
- dans l'onglet des domaines du conteneur, le domaine public : il n'est pas décrit par Pulumi, et ne l'est donc pas ici ;
- tout réglage fait à la main : sonde, réseau privé, tâches planifiées, HTTPS imposé.

### 2. Créer le bucket d'état

Dans la console, Object Storage : bucket `cartographie-nationale-terraform-state`, région Paris, privé, versionnement activé, dans le projet par défaut de la clé d'API de la CI. Cette clé doit pouvoir y lire, écrire et supprimer.

### 3. Déclarer les identifiants dans GitHub

Dans Settings, Secrets and variables, Actions, Variables : `INFRASTRUCTURE_IMPORT_IDS`.

```json
{ "container_namespace": "<uuid>", "container": "<uuid>", "registry_namespace": "<uuid>" }
```

Si `Deploy Preview` est un contrôle requis dans les règles de `main`, le remplacer par `Infrastructure plan`.

### 4. Lire le plan

Pousser la branche, ou relancer sa CI. Rien n'est encore modifié. Le résumé du job `Infrastructure plan` doit annoncer :

```
Plan: 5 to import, 0 to add, 2 to change, 0 to destroy.
```

- `scaleway_object_bucket.assets` : seulement `acl` et `force_destroy`, que le fournisseur ne sait pas lire. `acl` doit valoir `public-read`.
- `scaleway_container.web` : seulement `image`, ici `image-a-deployer` faute d'état.

**S'arrêter** si le plan détruit, remplace ou ajoute quoi que ce soit. Toute autre différence vient d'un réglage fait hors de Pulumi : la comprendre, et l'écrire dans le code si elle est voulue. Une différence sur `secret_environment_variables` signale un secret qui n'est plus celui de la production.

### 5. Sauvegarder l'état Pulumi

```bash
pulumi stack export --stack marc-gavanier/cartographie/prod --file <dossier hors du dépôt>/pulumi-prod.json
```

Ce fichier est confidentiel.

### 6. Fusionner

Le déploiement importe les cinq ressources et met le conteneur à jour, comme un déploiement ordinaire. Si le plan est refusé, la production n'a pas bougé : corriger ou annuler la fusion.

### 7. Vérifier

- Le site répond sur le domaine public, et l'adresse générée est inchangée.
- Une page charge ses fichiers statiques, et le formulaire de contact envoie un e-mail.
- Le plan d'une branche qui touche `infrastructure/` annonce `No changes`.

### Retour arrière, possible jusqu'ici

Annuler la fusion par une PR de revert : `release.yml` redéploie avec Pulumi, dont l'état décrit toujours les mêmes ressources. L'état OpenTofu peut rester, il ne fait rien de lui-même. Cela suppose de garder la stack Pulumi et le secret `PULUMI_ACCESS_TOKEN` : attendre plusieurs déploiements réussis avant l'étape 8.

### 8. Retirer Pulumi (IRRÉVERSIBLE)

Il n'y a plus de retour arrière automatique après cette étape.

1. Vérifier que le dernier plan OpenTofu annonce zéro destruction.
2. Retirer l'état sans toucher aux ressources, après avoir relu `pulumi stack rm --help` :

   ```bash
   pulumi stack rm marc-gavanier/cartographie/prod --force
   ```

3. Supprimer de GitHub le secret `PULUMI_ACCESS_TOKEN` et la variable `INFRASTRUCTURE_IMPORT_IDS`.
4. Supprimer `imports.tf`, la variable `import_ids` et `TF_VAR_import_ids` des workflows.
