# Fonctionnalité: Rechercher une adresse, un lieu ou un médiateur

> Une seule barre de recherche propose, au fil de la saisie, des médiateurs,
> des lieux et des adresses.

## Règle: Les propositions mêlent médiateurs, lieux et adresses

> La recherche attend une pause dans la saisie avant d'interroger les sources,
> pour ne pas solliciter la Géoplateforme à chaque caractère.

### Scénario: Une recherche propose des médiateurs, des lieux et des adresses

* Étant donné les sources de propositions :
  | source     | propositions           |
  | médiateurs | Jeanne Martin          |
  | lieux      | Médiathèque de Bourges |
  | adresses   | Bourges                |
* Quand je saisis "Bourges"
* Alors les propositions sont "Jeanne Martin, Médiathèque de Bourges, Bourges"

### Scénario: Les sources ne sont interrogées qu'après une pause dans la saisie

* Étant donné les sources de propositions :
  | source   | propositions |
  | adresses | Bourges      |
* Quand je saisis sans pause "Bou", puis "Bourg", puis "Bourges"
* Alors les sources n'ont reçu que la recherche "Bourges"

### Scénario: Une source en panne n'empêche pas les autres de répondre

* Étant donné les sources de propositions :
  | source   | propositions           |
  | lieux    | Médiathèque de Bourges |
  | adresses | en panne               |
* Quand je saisis "Bourges"
* Alors les propositions sont "Médiathèque de Bourges"
* Et la recherche signale l'indisponibilité de "adresses"
* Et l'équipe est prévenue de la panne de "adresses", sans le texte cherché

## Règle: Choisir un lieu ouvre sa fiche et centre la carte sur lui

### Scénario: Choisir un lieu proposé

* Étant donné la proposition "Médiathèque de Bourges" du lieu "mediatheque-bourges", en 47.081, 2.398
* Quand je la choisis
* Alors la page "/lieux/mediatheque-bourges" s'ouvre
* Et la carte se recentre sur 47.081, 2.398

### Scénario: Choisir un médiateur ouvre la fiche du lieu où il exerce

> L'API ne donne pas la position de ce lieu : la carte ne bouge pas.

* Étant donné la proposition "Jeanne Martin - Médiathèque de Bourges" du lieu "mediatheque-bourges", sans position
* Quand je la choisis
* Alors la page "/lieux/mediatheque-bourges" s'ouvre
* Et la carte ne se recentre pas

## Règle: Choisir une adresse liste les lieux autour d'elle, filtres conservés

> La liste annonce alors « les lieux les plus proches de » l'adresse choisie et
> reçoit le focus.

### Scénario: Choisir une adresse avec des filtres

* Étant donné la proposition "Bourges" de la commune "18033", en 47.081, 2.398
* Et les filtres de la recherche "services=Aide&page=2"
* Quand je la choisis
* Alors la page "/autour?services=Aide&lat=47.081&lng=2.398&adresse=Bourges&commune=18033" s'ouvre
* Et la liste autour de 47.081, 2.398 reçoit le focus

## Règle: Sur la liste des lieux proches, effacer la recherche ramène au département de la commune recherchée

### Scénario: Effacer la recherche depuis la liste des lieux proches

* Étant donné les filtres de la recherche "services=Aide&lat=48.45&lng=-4.257&adresse=Landerneau&commune=29103"
* Quand j'efface la recherche de la commune "29103" depuis "/autour"
* Alors la page "/bretagne/finistere?services=Aide" s'ouvre

### Scénario: Effacer la recherche depuis une autre page n'en change pas

* Quand j'efface la recherche de la commune "29103" depuis "/bretagne/finistere"
* Alors je reste sur la page
