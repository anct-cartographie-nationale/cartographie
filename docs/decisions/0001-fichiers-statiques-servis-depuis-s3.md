---
status: "accepted"
date: 2026-12-18
decision-makers:
  - Marc Gavanier
---

# Les fichiers statiques sont servis depuis un stockage S3

## Context and Problem Statement

L'application était d'abord exportée en site statique et publiée sur GitHub
Pages. Depuis qu'elle rend ses pages sur un serveur, elle tourne dans un
conteneur chez Scaleway, et chaque version apporte ses propres fichiers
JavaScript et CSS, dont le nom contient une empreinte du contenu.

Ces fichiers pèsent plusieurs mégaoctets. Ils peuvent être servis par le
conteneur lui-même, avec les pages, ou par un stockage séparé.

## Decision Drivers

- Coûter moins cher : le conteneur ne devrait servir que ce qu'il est seul à
  pouvoir produire, les pages et les API.
- Charger plus vite : un stockage S3 se place d'ordinaire derrière un réseau de
  diffusion (CDN), qui sert les fichiers depuis un point proche de la personne.

## Considered Options

- Servir les fichiers statiques depuis un stockage S3 (option retenue)
- Servir les fichiers statiques depuis le conteneur
- Exporter tout le site en statique sur GitHub Pages

## Decision Outcome

Option retenue : « Servir les fichiers statiques depuis un stockage S3 ». Le
conteneur ne rend que les pages et les API ; les pages chargent leurs fichiers
statiques depuis un bucket public, chez le même hébergeur.

### Les fichiers sont envoyés avant la bascule

Le déploiement envoie les fichiers de la nouvelle version avant de basculer le
conteneur, et n'efface jamais ceux des versions précédentes. Auparavant, le
bucket était vidé puis rempli après la bascule : pendant ce temps, le nouveau
site et les onglets déjà ouverts demandaient des fichiers absents.

### Les fichiers se gardent en cache sans limite

Le nom d'un fichier change avec son contenu : le navigateur peut donc le garder
aussi longtemps qu'il veut. Sans cette consigne, il retéléchargeait tout à
chaque visite.

### Le bucket autorise le chargement entre origines

Le bucket n'a pas le même nom de domaine que le site. Le navigateur refuse alors
certains chargements, comme celui du code que la carte exécute en arrière-plan,
à moins que le bucket ne les autorise. Il autorise donc la lecture depuis toutes
les origines.

### Les fichiers sont envoyés compressés

Un stockage S3 ne compresse pas ce qu'il sert et ne tient pas compte des
encodages qu'accepte le navigateur : il renvoie chaque fichier tel qu'il a été
déposé, avec les en-têtes déposés avec lui. Les fichiers JavaScript et CSS d'une
version pesaient 3 109 Kio sans compression, et 814 Kio en gzip.

Le déploiement compresse donc en gzip, avant de les envoyer, les fichiers de
texte, et les dépose en déclarant cet encodage ; le type de chaque fichier ne
change pas. Les polices et les images, déjà compressées, sont envoyées telles
quelles. Gzip est retenu parce que tous les navigateurs l'acceptent : un fichier
stocké compressé est servi compressé à tous, sans négociation. Brotli, plus
efficace, demanderait de garder deux versions de chaque fichier et un service
capable de choisir entre elles selon le navigateur.

Placer un CDN devant le bucket, ou revenir à un service par le conteneur, aurait
permis cette négociation, au prix d'un service de plus à payer et à configurer,
ou de l'abandon de cette décision.

### Consequences

- Good, because un onglet resté ouvert sur une ancienne version continue de
  fonctionner après un déploiement.
- Good, because une personne qui revient sur le site ne retélécharge que ce qui
  a changé.
- Good, because les fichiers de texte se téléchargent environ quatre fois moins
  lourds.
- Bad, because un défaut de chargement entre origines ne se voit pas en local,
  où tout vient de la même origine.
- Bad, because les deux raisons du choix viennent de l'usage chez AWS, où un CDN
  se place devant S3. Chez Scaleway, aucun CDN n'est placé devant le bucket : le
  gain de coût et celui de la proximité n'ont pas été mesurés.
- Neutral, because un navigateur qui n'accepterait pas gzip ne pourrait pas lire
  les fichiers ; aucun navigateur en usage n'est dans ce cas.
- Bad, because le bucket grossit à chaque version : rien n'efface les anciens
  fichiers. Cible à atteindre, ticket à ouvrir.

## Pros and Cons of the Options

### Servir les fichiers statiques depuis le conteneur

C'est le fonctionnement par défaut de Next.js : rien à configurer, et tout vient
de la même origine. Mais chaque fichier passe par le conteneur, et un conteneur
ne connaît que les fichiers de sa propre version : après un déploiement, un
onglet resté ouvert demanderait des fichiers qui n'existent plus.

### Exporter tout le site en statique sur GitHub Pages

C'était le premier hébergement du site. Un export statique ne rend aucune page à
la demande et n'a pas d'API.

## More Information

### Où trouver le détail

- [Workflow de publication et de déploiement](../../.github/workflows/release.yml)
- [Envoi des fichiers au bucket](../../.github/workflows/deploy.reusable.yml)
- [Déclaration du bucket](../../infrastructure/static.tf)

### Références

- [En-têtes déposés avec un fichier par la CLI AWS](https://docs.aws.amazon.com/cli/latest/reference/s3/sync.html)
- [Option assetPrefix de Next.js](https://nextjs.org/docs/app/api-reference/config/next-config-js/assetPrefix)

### Historique

- 2026-12-10, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
- 2026-12-14, Marc Gavanier : ajout des raisons de la décision.
- 2026-12-18, Marc Gavanier : envoi des fichiers compressés en gzip.
