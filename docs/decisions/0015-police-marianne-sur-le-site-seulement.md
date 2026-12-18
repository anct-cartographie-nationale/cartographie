---
status: "accepted"
date: 2026-12-18
decision-makers:
  - Marc Gavanier
---

# Police Marianne sur le site seulement, hors des versions partagées

## Context and Problem Statement

Le site s'affichait dans la police du système de chaque visiteur. Marianne est
la police de la marque de l'État et du Système de design de l'État (DSFR),
celle des autres services de l'ANCT, dont la Coop de la médiation numérique.

Le même code s'affiche pourtant à trois endroits : le site, en .gouv.fr ; ses
pages chargées en iframe par le paramètre d'intégration, chez des tiers ; le
web component, publié sur npm et intégré par des sites qui ne sont pas en
.gouv.fr. Les modalités d'utilisation du DSFR réservent ses fondamentaux, dont
la typographie, aux sites de l'État en .gouv.fr (§7 et §14), protègent les
droits de l'État sur eux (§20) et renvoient, pour Marianne, à des modalités
propres à la typographie.

## Decision Drivers

- Respecter les modalités d'utilisation du DSFR : pas de Marianne sur un site
  qui n'est pas en .gouv.fr.
- L'outil standard de Next.js pour les polices, sans service tiers.
- Ne rien ajouter au web component, déjà au plus près de son budget de poids.
- Ne pas décaler la mise en page quand la police arrive.

## Considered Options

- Fichiers de Marianne copiés dans le dépôt, chargés par `next/font/local`
- Dépendance au paquet `@gouvfr/dsfr`
- Marianne appliquée à tout le document, retirée en mode iframe
- Marianne appliquée aux seuls conteneurs des pages

## Decision Outcome

Option retenue : « Fichiers de Marianne copiés dans le dépôt, chargés par
`next/font/local` », parce qu'elle ne sert la police qu'au site, sans toucher au
web component ni aux pages en iframe.

### Le site, et lui seul, s'affiche en Marianne

Le site s'affiche en Marianne dans toutes ses instances : production, previews
et développement local. Les pages en iframe gardent la police du système, et le
web component aussi : ni ses feuilles de style, ni son code, ni ses fichiers ne
nomment Marianne. Les pages d'erreur gardent aussi la police du système, parce
qu'elles peuvent s'afficher dans une iframe sans savoir qu'elles y sont.

La police s'applique au document entier dès qu'une mise en page du site le
demande, pour que les panneaux et les infobulles, rattachés au document hors
de la page, la reçoivent aussi. Une page en iframe ne la demande pas. Les pages
légales ne savent pas si elles sont dans une iframe : depuis une carte intégrée,
les liens qui y mènent s'ouvrent donc dans un nouvel onglet, sur le site.

### Les fichiers viennent de la distribution officielle du DSFR

Les fichiers woff2 viennent du paquet `@gouvfr/dsfr`, en version 1.15.4. Seules
les graisses que le site utilise sont gardées : légère, normale, normale en
italique, moyenne et grasse. Le DSFR ne fournit pas de demi-grasse : le
navigateur affiche la grasse à sa place, comme sur les sites du DSFR.

### La police n'est jamais préchargée

Next.js décide du préchargement au moment de la construction, selon le fichier
qui charge la police, et le mode iframe se décide à la requête, sur une même
page. Précharger la police la ferait télécharger dans les iframes. La police
s'affiche donc à son arrivée, à la place d'une police de repli aux mêmes
métriques, qui limite le décalage de la mise en page.

### Consequences

- Good, because le site porte la typographie de l'État, comme les autres
  services de l'ANCT.
- Good, because les intégrations chez des tiers ne reçoivent aucun fichier ni
  aucune mention de Marianne.
- Bad, because une page télécharge de deux à quatre fichiers de près de 60 ko
  chacun, et son texte change de police à leur arrivée.
- Bad, because Marianne est plus large que la police du système : les textes
  prennent plus de place et passent plus tôt à la ligne.
- Neutral, because une nouvelle version de Marianne se copie à la main depuis
  le paquet du DSFR.

### Confirmation

Un parcours de bout en bout vérifie, sur le site construit, que le texte d'une
page s'affiche en Marianne, et qu'en mode iframe il garde la police du système
sans précharger ni télécharger de fichier de police. La CI vérifie que le web
component construit, et celui que la release publie, ne contiennent ni le nom
de Marianne ni aucun fichier de police. La structure du dépôt n'admet de
fichier woff2 qu'à l'emplacement de la police du site.

## Pros and Cons of the Options

### Dépendance au paquet `@gouvfr/dsfr`

Elle aurait suivi les versions du DSFR par Renovate, mais le paquet pèse plus
de 100 Mo, pour moins de 300 ko de polices utiles, et demande d'accepter ses
modalités d'utilisation à l'installation, y compris en CI. Les fichiers de
Marianne changent rarement.

### Marianne appliquée à tout le document, retirée en mode iframe

Plus simple à brancher, mais tout texte placé hors des pages, comme l'annonce
des changements de page par Next.js, aurait fait télécharger la police dans les
iframes, et le document entier aurait dû être rendu à chaque requête pour
connaître le mode.

### Marianne appliquée aux seuls conteneurs des pages

Elle évitait toute règle sur le document, mais les panneaux des filtres et les
infobulles, rattachés au document hors des pages, restaient dans la police du
système.

## More Information

### Où trouver le détail

- [Chargement de la police](../../src/configuration/nextjs/police-du-site.ts)
- [Mise en page du site](../../src/app/(main)/layout.tsx)

### Références

- [Modalités d'utilisation du DSFR](https://github.com/GouvernementFR/dsfr/blob/main/doc/legal/cgu.md),
  §7, §14, §20 et la procédure d'agrément, §46 à §48
- [Licence Ouverte 2.0 du DSFR](https://github.com/GouvernementFR/dsfr/blob/main/LICENSE.md)
- [La typographie de la marque de l'État](https://www.info.gouv.fr/marque-de-letat/la-typographie)
- [Polices dans Next.js](https://nextjs.org/docs/app/api-reference/components/font)

### À vérifier

- Les modalités propres à la typographie, sur le site de la marque de l'État,
  qui n'ont pas été lues au moment de la décision.
- L'agrément du Service d'information du Gouvernement pour l'usage du DSFR sur
  le site.

### Historique

- 2026-12-18, Marc Gavanier : rédaction initiale de l'ADR.
