# Fonctionnalité: Afficher les lieux sur la carte

> À partir du zoom d'une agglomération, la carte charge les lieux zone par
> zone, puis les regroupe quand ils sont trop proches pour être distingués.

## Règle: Une zone de carte ne reçoit que ses lieux, réduits à leur nom et à leur position

> La carte est découpée en zones de 1,2° de longitude sur 0,6° de latitude.
> Un lieu sans coordonnées ne peut pas être placé sur la carte.

### Scénario: La zone de Lyon reçoit les lieux de Lyon et de Villeurbanne

* Étant donné les lieux :
  | id | nom                     | code INSEE | latitude | longitude | téléphone    |
  | 1  | Médiathèque de Lyon     | 69123      | 45.7578  | 4.8320    | +33478000000 |
  | 2  | Espace de Villeurbanne  | 69266      | 45.7719  | 4.8902    |              |
  | 3  | France Services Bourg   | 01053      | 46.2052  | 5.2255    |              |
  | 4  | Tiers-lieu de Marseille | 13055      | 43.2965  | 5.3698    |              |
  | 5  | Lieu sans coordonnées   | 69123      |          |           |              |
* Quand je charge la zone de carte qui contient la position 45.75, 4.83
* Alors la zone reçoit les lieux :
  | id | nom                    | latitude | longitude |
  | 2  | Espace de Villeurbanne | 45.7719  | 4.8902    |
  | 1  | Médiathèque de Lyon    | 45.7578  | 4.832     |

## Règle: Les filtres choisis s'appliquent aux lieux de la carte

### Scénario: Seul le lieu qui propose le service demandé est placé sur la carte

* Étant donné les lieux :
  | id | nom                    | code INSEE | latitude | longitude | services                           |
  | 1  | Médiathèque de Lyon    | 69123      | 45.7578  | 4.8320    | Aide aux démarches administratives |
  | 2  | Espace de Villeurbanne | 69266      | 45.7719  | 4.8902    | Loisirs et créations numériques    |
* Quand je charge la zone de carte qui contient la position 45.75, 4.83 avec les filtres :
  | services | Aide aux démarches administratives |
* Alors la zone reçoit les lieux :
  | id | nom                 | latitude | longitude |
  | 1  | Médiathèque de Lyon | 45.7578  | 4.832     |

## Règle: Des lieux trop proches pour le zoom se regroupent, et se séparent en zoomant

### Scénario: Deux lieux du centre de Lyon se regroupent au zoom 10 et se séparent au zoom 16

* Étant donné les lieux :
  | id | nom                    | code INSEE | latitude | longitude |
  | 1  | Médiathèque de Lyon    | 69123      | 45.7578  | 4.8320    |
  | 2  | Espace des Terreaux    | 69123      | 45.7670  | 4.8340    |
* Quand je regarde la carte au zoom 10 entre les positions 45.70, 4.70 et 45.90, 5.00
* Alors la carte présente "un regroupement de 2 lieux"
* Quand je regarde la carte au zoom 16 entre les positions 45.70, 4.70 et 45.90, 5.00
* Alors la carte présente "Espace des Terreaux, Médiathèque de Lyon"

## Règle: Le survol d'un lieu de la liste met en évidence le regroupement qui le contient

### Scénario: Survoler la médiathèque de Lyon met en évidence son regroupement

* Étant donné les lieux :
  | id | nom                    | code INSEE | latitude | longitude |
  | 1  | Médiathèque de Lyon    | 69123      | 45.7578  | 4.8320    |
  | 2  | Espace des Terreaux    | 69123      | 45.7670  | 4.8340    |
  | 3  | France Services Bourg  | 01053      | 46.2052  | 5.2255    |
* Quand je survole le lieu "1" dans la liste
* Et je regarde la carte au zoom 10 entre les positions 45.70, 4.70 et 45.90, 5.00
* Alors le regroupement mis en évidence contient "Espace des Terreaux, Médiathèque de Lyon"

## Règle: Une zone déjà chargée s'affiche sans attendre

> La carte garde en mémoire les lieux des zones qu'elle a chargées : y revenir
> les présente dès le premier affichage, sans les redemander.

### Scénario: Revenir sur le centre de Lyon présente aussitôt ses lieux

* Étant donné les lieux :
  | id | nom                    | code INSEE | latitude | longitude |
  | 1  | Médiathèque de Lyon    | 69123      | 45.7578  | 4.8320    |
  | 2  | Espace des Terreaux    | 69123      | 45.7670  | 4.8340    |
* Quand je regarde la carte au zoom 16 entre les positions 45.70, 4.70 et 45.90, 5.00
* Et je reviens sur la carte au zoom 16 entre les positions 45.70, 4.70 et 45.90, 5.00
* Alors la carte présente "Espace des Terreaux, Médiathèque de Lyon"

## Règle: Une zone refusée par un serveur surchargé est redemandée

> Sans nouvelle demande, ses lieux manqueraient à la carte jusqu'au prochain
> déplacement, sans que rien ne le signale.

### Scénario: La médiathèque de Lyon s'affiche malgré un premier refus

* Étant donné les lieux :
  | id | nom                    | code INSEE | latitude | longitude |
  | 1  | Médiathèque de Lyon    | 69123      | 45.7578  | 4.8320    |
* Et un serveur surchargé qui refuse la première demande
* Quand je regarde la carte au zoom 16 entre les positions 45.70, 4.82 et 45.79, 4.90
* Alors la carte présente "Médiathèque de Lyon"
