# Infrastructure

L'infrastructure de la Cartographie est décrite en HCL et déployée avec [OpenTofu](https://opentofu.org) sur [Scaleway](https://www.scaleway.com), avec le [fournisseur Scaleway](https://search.opentofu.org/provider/scaleway/scaleway/latest).

- [Ressources](#ressources)
- [État](#état)
- [Déploiement](#déploiement)
- [Previews](#previews)
- [Lire un plan en local](#lire-un-plan-en-local)

## Ressources

| Fichier                                     | Contenu                                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| `container.tf`                              | Espace de noms et conteneur serverless, avec ses variables d'environnement           |
| `registry.tf`                               | Registre d'images, en production seulement                                           |
| `static.tf`                                 | Bucket public des fichiers statiques                                                 |
| `locals.tf`                                 | Noms et réglages propres à chaque environnement                                      |
| `variables.tf`, `outputs.tf`, `versions.tf` | Entrées, sorties, versions et stockage de l'état                                     |
| `nginx/`                                    | Configuration de nginx et de CrowdSec dans l'image, et ses tests (`pnpm test:infra`) |

**Ne jamais recréer le conteneur ni son espace de noms.** `cartographie.societenumerique.gouv.fr` est un CNAME vers l'adresse que Scaleway génère pour le conteneur, dans une zone DNS que nous ne gérons pas. Une nouvelle adresse coupe le site jusqu'à ce que le CNAME soit corrigé par un tiers. Changer leur nom, leur région ou leur projet les recrée. Deux protections s'y opposent :

- `prevent_destroy` sur l'espace de noms, le conteneur, le registre et le bucket de production. Il ne protège plus une ressource dont le bloc est retiré du code ;
- `.github/scripts/infrastructure-plan.sh`, en CI et au déploiement, refuse tout plan qui détruit une ressource, ou qui crée en production une ressource qui y existe déjà.

Une destruction voulue se fait donc depuis un poste, après lecture du plan.

La variable `namespace` choisit l'environnement : `main` pour la production, un nom tiré de la branche pour une preview (`.github/scripts/namespace-de-branche.sh`).

|                              | Production (`main`)                        | Preview (nom de la branche)        |
| ---------------------------- | ------------------------------------------ | ---------------------------------- |
| Noms                         | `cartographie-prod-...`                    | `cartographie-<namespace>-...`     |
| Instances                    | 1 à 5                                      | 0 à 1                              |
| Adresse                      | Domaine public en CNAME                    | Domaine généré par Scaleway        |
| E-mails                      | Brevo, mot de passe dans le Secret Manager | Aucun envoi                        |
| Bucket de fichiers statiques | Protégé                                    | Détruit avec son contenu           |
| Registre                     | Le sien                                    | Celui de la production             |

Une preview construit son application avec `NEXT_ASSET_PREFIX` égal à la sortie `asset_prefix`, prévisible avant la construction. Son bucket doit exister avant l'envoi des fichiers, donc avant le conteneur : un premier `apply` limité à `-target=scaleway_object_bucket_acl.assets` le crée.

Le bucket garde l'attribut `acl`, pourtant déprécié. Sans lui, le fournisseur ne relit pas l'ACL du bucket et appliquerait sa valeur par défaut, `private`, sur un bucket qui est public.

## État

L'état est dans le bucket `cartographie-nationale-terraform-state`, sous la clé `cartographie-<namespace>.tfstate`. Ce bucket, privé et versionné, se crée à la main, car il doit exister avant OpenTofu.

**Verrou.** `use_lockfile` est actif. Scaleway annonce depuis le 26 mai 2026 les écritures conditionnelles et le verrou d'état ([journal des versions](https://github.com/scaleway/docs-content/blob/main/changelog/may2026/2026-05-26-object-storage-added-conditional-writes-and-terraform-s.mdx)), et la documentation du fournisseur recommande `use_lockfile` ([guide](https://github.com/scaleway/terraform-provider-scaleway/blob/v2.89.0/docs/guides/backend_guide.md)). Après un déploiement interrompu, un verrou peut rester : `tofu force-unlock <identifiant>`, une fois certain qu'aucun déploiement ne tourne.

## Déploiement

À chaque fusion dans `main`, `release.yml` publie la version sur npm et attend qu'elle y soit disponible, puis enchaîne trois workflows réutilisables, depuis le tag de la version :

1. `build.reusable.yml` construit l'application, puis l'image, et pousse celle-ci dans le registre ;
2. `infrastructure-plan.reusable.yml` planifie avec l'image déjà déployée : le plan ne montre que les changements d'infrastructure. S'il en contient, le déploiement attend une approbation dans l'environnement GitHub `infrastructure-approval` ;
3. `deploy.reusable.yml` envoie les fichiers statiques dans le bucket, **avant** le conteneur : une nouvelle page ne doit jamais demander un fichier absent. Il planifie ensuite avec la nouvelle image, refuse un plan dangereux, applique le plan lu, puis attend que le conteneur réponde.

Après un déploiement réussi, `.github/scripts/elaguer-le-registre.sh` liste les tags de l'image de production au-delà des 10 plus récents (hors `latest` et l'image déployée), et les images de preview dont aucune PR ouverte ne porte le label `preview`. La release le lance avec l'option `--appliquer`, qui supprime ce qu'il liste ; sans elle, il se contente de lister.

Sur une branche qui touche `infrastructure/`, le job `Infrastructure plan` de `ci.yml` publie le plan dans le résumé du run. Il ne prend pas le verrou, pour ne pas bloquer un déploiement.

S'il manque une source de données dans Grafana, la resynchroniser : `POST https://api.scaleway.com/cockpit/v1/grafana/sync-data-sources`, avec l'en-tête `X-Auth-Token` et le corps `{"project_id": "..."}`.

## Previews

Le label `preview` sur une PR déploie sa branche dans un environnement à part, avec `preview.yml` : construction, création du bucket des fichiers statiques, envoi des fichiers, puis conteneur. Chaque push sur la branche redéploie la preview. Son adresse est celle que Scaleway génère pour le conteneur ; elle s'affiche dans la PR.

Une preview n'envoie pas d'e-mail (aucun serveur SMTP n'est configuré, nodemailer ne fait que composer le message), ne mesure pas l'audience et n'est pas indexée (`X-Robots-Tag: noindex`). Elle lit les données de production de l'API, sans les modifier.

Retirer le label ou fermer la PR lance `remove-preview.yml`, qui détruit l'infrastructure de la preview, supprime son état, son image et son environnement GitHub. Ce workflow se lance aussi à la main, avec le nom de la branche. Il refuse le namespace de la production. La suppression de l'environnement GitHub passe par la GitHub App `cartographie-ci`, seule autorisée à administrer le dépôt : son identifiant et sa clé sont dans la variable `CARTOGRAPHIE_CI_APP_CLIENT_ID` et le secret `CARTOGRAPHIE_CI_APP_PRIVATE_KEY`.

## Lire un plan en local

Il faut OpenTofu, dans la version de `versions.tf`. Copier `.env.example` en `.env` et le remplir : les variables `AWS_*` prennent les mêmes valeurs que `SCW_ACCESS_KEY` et `SCW_SECRET_KEY`.

```bash
set -a; source infrastructure/.env; set +a
tofu -chdir=infrastructure init -backend-config="key=cartographie-main.tfstate"
tofu -chdir=infrastructure plan -lock=false
```
