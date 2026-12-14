# Fonctionnalité: Compter les lieux par région et par département

> La carte de France affiche, sur chaque région puis sur chaque département,
> le nombre de lieux d'inclusion numérique qui répondent aux filtres choisis.

## Règle: Chaque lieu compte dans le département de sa commune

### Scénario: Les lieux de métropole et d'outre-mer sont comptés dans leur département

* Étant donné les lieux recensés :
  | nom                       | code INSEE |
  | Médiathèque de Lyon       | 69123      |
  | Espace numérique Villeurbanne | 69266  |
  | France Services Bourg     | 01053      |
  | Case numérique Saint-Denis | 97411     |
* Quand je consulte les statistiques de la carte
* Alors le département "69" compte 2 lieux
* Et le département "01" compte 1 lieu
* Et le département "974" compte 1 lieu
* Et le département "75" compte 0 lieu

## Règle: Une région additionne les lieux de ses départements

### Scénario: La région Auvergne-Rhône-Alpes totalise le Rhône et l'Ain

* Étant donné les lieux recensés :
  | nom                       | code INSEE |
  | Médiathèque de Lyon       | 69123      |
  | Espace numérique Villeurbanne | 69266  |
  | France Services Bourg     | 01053      |
  | Tiers-lieu de Marseille   | 13055      |
* Quand je consulte les statistiques de la carte
* Alors la région "84" compte 3 lieux
* Et la région "93" compte 1 lieu

## Règle: Seuls les lieux qui répondent aux filtres sont comptés

### Scénario: Le filtre sur un service écarte les lieux qui ne le proposent pas

* Étant donné les lieux recensés :
  | nom                   | code INSEE | services                                                          |
  | Médiathèque de Lyon   | 69123      | Aide aux démarches administratives                                |
  | Fablab de Villeurbanne | 69266     | Loisirs et créations numériques                                   |
  | France Services Bourg | 01053      | Aide aux démarches administratives, Accès internet et matériel informatique |
* Quand je consulte les statistiques de la carte avec les filtres :
  | services | Aide aux démarches administratives |
* Alors le département "69" compte 1 lieu
* Et le département "01" compte 1 lieu
* Et la région "84" compte 2 lieux

## Règle: Une carte restreinte à un territoire ne présente que ses régions et ses départements

### Scénario: Une carte du Rhône ne présente que le Rhône et sa région

* Étant donné les lieux recensés :
  | nom                 | code INSEE |
  | Médiathèque de Lyon | 69123      |
* Quand je consulte les statistiques de la carte avec les filtres :
  | territoire_type | departements |
  | territoires     | 69           |
* Alors les régions présentées sont "auvergne-rhone-alpes"
* Et les départements présentés sont "rhone"
