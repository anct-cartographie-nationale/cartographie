# Fonctionnalité: Naviguer sur la carte de France

> La carte montre d'abord le nombre de lieux par région, puis par département,
> puis les lieux eux-mêmes, à mesure que l'on zoome.

## Règle: Le niveau de détail suit le zoom

> Jusqu'au zoom 7, la carte montre le nombre de lieux de chaque région ; entre
> 7 et 9, celui de chaque département ; au-delà de 9, les lieux.

### Scénario: Zoomer montre les régions, puis les départements, puis les lieux

* Quand je regarde la carte aux zooms :
  | 5   |
  | 7   |
  | 7.5 |
  | 9   |
  | 9.5 |
  | 13  |
* Alors la carte montre :
  | régions      |
  | régions      |
  | départements |
  | départements |
  | lieux        |
  | lieux        |

## Règle: La carte se cadre sur la France, ou sur la région ou le département de la page

> Une intégration peut imposer un zoom plus rapproché ou un autre centre : le
> zoom imposé n'est retenu que s'il est plus proche que celui du territoire.

### Scénario: La page d'une région cadre la carte sur elle

* Quand j'ouvre la carte de "Bretagne"
* Alors la carte est centrée sur "Bretagne", à son zoom

### Scénario: Une intégration impose un zoom plus rapproché et un autre centre

* Étant donné une intégration centrée sur 47.081, 2.398 au zoom 12
* Quand j'ouvre la carte de "France métropolitaine"
* Alors la carte est centrée sur 47.081, 2.398 au zoom 12

### Scénario: Un zoom imposé plus éloigné que celui du territoire est ignoré

* Étant donné une intégration au zoom 2
* Quand j'ouvre la carte de "France métropolitaine"
* Alors la carte est centrée sur "France métropolitaine", à son zoom

## Règle: Déplacer la carte à la main liste les lieux autour du nouveau centre

> Tant que la personne ne fait que déplacer la carte, la liste se met à jour
> sans ajouter d'étape dans l'historique de navigation.

### Scénario: Déplacer la carte depuis un département ouvre la liste des lieux proches, filtres conservés

* Étant donné que je consulte "/bretagne/finistere?services=Aide&page=2"
* Quand je déplace la carte à la main vers 48.4504, -4.2511 au zoom 13
* Alors la liste "/autour?services=Aide&lat=48.45&lng=-4.251" s'ouvre, avec une étape de plus dans l'historique

### Scénario: Déplacer encore la carte remplace la liste, sans nouvelle étape

* Étant donné que je consulte "/autour?lat=48.45&lng=-4.251"
* Quand je déplace la carte à la main vers 48.39, -4.486 au zoom 13
* Alors la liste "/autour?lat=48.39&lng=-4.486" s'ouvre, sans étape de plus dans l'historique

## Règle: La carte de la fragilité numérique se superpose sur demande

> Elle est découpée par département, puis par intercommunalité, puis par
> commune, à mesure que l'on zoome.

### Scénario: La fragilité numérique n'apparaît pas sans la demander

* Quand je regarde la carte au zoom 6 sans la fragilité numérique
* Alors aucune zone de fragilité n'est affichée

### Scénario: La fragilité numérique s'affine avec le zoom

* Quand je demande la fragilité numérique aux zooms :
  | 6  |
  | 10 |
  | 13 |
* Alors les zones de fragilité sont découpées par :
  | département      |
  | intercommunalité |
  | commune          |

## Règle: Au retour sur la carte, la dernière position consultée est retrouvée

### Scénario: Revenir à la liste autour du dernier centre retrouve la carte telle qu'elle était

* Étant donné que je consulte "/autour?lat=47.081&lng=2.398"
* Et que j'ai déplacé la carte à la main vers 47.081, 2.398 au zoom 14
* Quand je reviens sur la carte autour de 47.081, 2.398
* Alors la carte est centrée sur 47.081, 2.398 au zoom 14

### Scénario: Ouvrir la carte ailleurs ne reprend pas la dernière position

* Étant donné que je consulte "/autour?lat=47.081&lng=2.398"
* Et que j'ai déplacé la carte à la main vers 47.081, 2.398 au zoom 14
* Quand je reviens sur la carte autour de 45.764, 4.835
* Alors la carte est centrée sur "France métropolitaine", à son zoom
