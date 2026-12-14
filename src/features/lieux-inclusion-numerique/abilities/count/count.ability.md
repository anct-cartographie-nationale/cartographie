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

> Les horaires d'un lieu sont écrits à son heure locale : l'heure demandée
> s'entend à l'heure du lieu, celle de Paris en métropole, celle de La Réunion,
> des Antilles ou de la Guyane outre-mer.

### Scénario: Un lundi à 10 h, seul le lieu ouvert le matin est compté

* Étant donné les lieux :
  | nom                     | code INSEE | horaires          |
  | Médiathèque de Lyon     | 69123      | Mo-Fr 09:00-12:00 |
  | France Services Bourg   | 01053      | Mo-Fr 14:00-18:00 |
  | Tiers-lieu de Marseille | 13055      |                   |
* Quand je compte les lieux avec les filtres :
  | ouvert_actuellement | 2026-12-14T10:00:00+01:00 |
* Alors 1 lieu est compté

### Scénario: À 9 h 15 à La Réunion, 6 h 15 à Paris, seul le lieu de La Réunion est compté

* Étant donné les lieux :
  | nom                           | code INSEE | horaires          |
  | Médiathèque de Saint-Denis    | 97411      | Mo-Fr 08:30-12:00 |
  | Médiathèque de Lyon           | 69123      | Mo-Fr 08:30-12:00 |
* Quand je compte les lieux avec les filtres :
  | ouvert_actuellement | 2026-12-15T09:15:00+04:00 |
* Alors 1 lieu est compté

### Scénario: À 17 h 15 aux Antilles, 22 h 15 à Paris, les lieux de Guadeloupe et de Martinique sont comptés

* Étant donné les lieux :
  | nom                           | code INSEE | horaires          |
  | France Services Basse-Terre   | 97105      | Mo-Fr 14:00-18:00 |
  | Médiathèque de Fort-de-France | 97209      | Mo-Fr 14:00-18:00 |
  | Médiathèque de Lyon           | 69123      | Mo-Fr 14:00-18:00 |
* Quand je compte les lieux avec les filtres :
  | ouvert_actuellement | 2026-12-15T17:15:00-04:00 |
* Alors 2 lieux sont comptés

## Règle: Le filtre « ouvert le week-end » retient les lieux ouverts le samedi ou le dimanche qui viennent, à l'heure du lieu

### Scénario: Un samedi à 3 h à Paris, il est encore vendredi en Guadeloupe

* Étant donné les lieux :
  | nom                         | code INSEE | horaires                |
  | France Services Basse-Terre | 97105      | 2026 Dec 19 09:00-12:00 |
  | Médiathèque de Lyon         | 69123      | 2026 Dec 19 09:00-12:00 |
* Et nous sommes le "2026-12-19T03:00:00+01:00"
* Quand je compte les lieux avec les filtres :
  | ouvert_le_week_end | true |
* Alors 1 lieu est compté
