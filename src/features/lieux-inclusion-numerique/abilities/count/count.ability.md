# Fonctionnalité: Compter les lieux d'inclusion numérique

> Le nombre de lieux s'affiche sur la carte de France et dans l'API des
> statistiques : il répond aux mêmes filtres que la liste des lieux.

## Règle: Sans filtre, tous les lieux sont comptés

### Scénario: Trois lieux référencés donnent un total de trois

* Étant donné les lieux :
  | nom                       | code INSEE |
  | Médiathèque de Lyon       | 69123      |
  | France Services Bourg     | 01053      |
  | Tiers-lieu de Marseille   | 13055      |
* Quand je compte les lieux
* Alors 3 lieux sont comptés

## Règle: Un lieu est compté s'il propose au moins un des services demandés

### Scénario: Deux services demandés retiennent les lieux qui proposent l'un ou l'autre

* Étant donné les lieux :
  | nom                     | code INSEE | services                                |
  | Médiathèque de Lyon     | 69123      | Aide aux démarches administratives      |
  | Fablab de Villeurbanne  | 69266      | Loisirs et créations numériques         |
  | France Services Bourg   | 01053      | Accès internet et matériel informatique |
* Quand je compte les lieux avec les filtres :
  | services | Aide aux démarches administratives,Accès internet et matériel informatique |
* Alors 2 lieux sont comptés

## Règle: Des filtres de nature différente se cumulent

### Scénario: Un lieu doit proposer le service et relever du dispositif demandés

* Étant donné les lieux :
  | nom                   | code INSEE | services                           | dispositifs     |
  | France Services Bourg | 01053      | Aide aux démarches administratives | France Services |
  | Médiathèque de Lyon   | 69123      | Aide aux démarches administratives |                 |
  | Mairie de Vienne      | 38544      |                                    | France Services |
* Quand je compte les lieux avec les filtres :
  | services                        | Aide aux démarches administratives |
  | dispositif_programmes_nationaux | France Services                    |
* Alors 1 lieu est compté

## Règle: Le compte d'une région ou d'un département ne retient que ses lieux

### Scénario: Le compte de la région Auvergne-Rhône-Alpes écarte un lieu de Marseille

* Étant donné les lieux :
  | nom                     | code INSEE |
  | Médiathèque de Lyon     | 69123      |
  | France Services Bourg   | 01053      |
  | Tiers-lieu de Marseille | 13055      |
* Quand je compte les lieux de la région "auvergne-rhone-alpes"
* Alors 2 lieux sont comptés

### Scénario: Le compte du département du Rhône écarte un lieu de l'Ain

* Étant donné les lieux :
  | nom                   | code INSEE |
  | Médiathèque de Lyon   | 69123      |
  | France Services Bourg | 01053      |
* Quand je compte les lieux du département "rhone"
* Alors 1 lieu est compté

## Règle: Le filtre « ouvert actuellement » ne retient que les lieux ouverts à l'heure demandée

### Scénario: Un lundi à 10 h, seul le lieu ouvert le matin est compté

* Étant donné les lieux :
  | nom                     | code INSEE | horaires          |
  | Médiathèque de Lyon     | 69123      | Mo-Fr 09:00-12:00 |
  | France Services Bourg   | 01053      | Mo-Fr 14:00-18:00 |
  | Tiers-lieu de Marseille | 13055      |                   |
* Quand je compte les lieux avec les filtres :
  | ouvert_actuellement | 2026-12-14T10:00:00Z |
* Alors 1 lieu est compté
