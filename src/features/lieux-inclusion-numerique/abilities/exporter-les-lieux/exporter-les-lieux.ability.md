# Fonctionnalité: Exporter les lieux d'inclusion numérique

> L'export télécharge, en une fois, tous les lieux qui répondent aux filtres
> de la page consultée : à l'échelle nationale ou d'une région.

## Règle: L'export contient tous les lieux qui répondent aux filtres, sans pagination

### Scénario: Seuls les lieux qui proposent le service demandé sont exportés

* Étant donné les lieux :
  | nom                     | code INSEE | services                           |
  | Médiathèque de Lyon     | 69123      | Aide aux démarches administratives |
  | Fablab de Villeurbanne  | 69266      | Loisirs et créations numériques    |
  | France Services Bourg   | 01053      | Aide aux démarches administratives |
* Quand j'exporte les lieux avec les filtres :
  | services | Aide aux démarches administratives |
* Alors les lieux exportés sont "France Services Bourg, Médiathèque de Lyon"

## Règle: Les lieux exportés sont classés par ordre alphabétique, sans tenir compte des majuscules ni des accents

### Scénario: Un nom accentué prend sa place dans l'ordre alphabétique

* Étant donné les lieux :
  | nom                 | code INSEE |
  | médiathèque d'Albi  | 81004      |
  | Espace public       | 69123      |
  | Écoles numériques   | 13055      |
* Quand j'exporte les lieux
* Alors les lieux exportés sont "Écoles numériques, Espace public, médiathèque d'Albi"

## Règle: L'export d'une région ne contient que les lieux de ses départements

### Scénario: L'export de la Corse écarte un lieu du continent

* Étant donné les lieux :
  | nom                    | code INSEE |
  | Médiathèque d'Ajaccio  | 2A004      |
  | Espace de Bastia       | 2B033      |
  | Tiers-lieu de Marseille | 13055     |
* Quand j'exporte les lieux de la région "corse"
* Alors les lieux exportés sont "Espace de Bastia, Médiathèque d'Ajaccio"

## Règle: Un lieu exporté garde toutes ses informations

### Scénario: Les horaires et le téléphone d'un lieu figurent dans l'export

* Étant donné les lieux :
  | nom                 | code INSEE | horaires          | téléphone      |
  | Médiathèque de Lyon | 69123      | Mo-Fr 09:00-12:00 | +33478000000   |
* Quand j'exporte les lieux
* Alors le lieu exporté "Médiathèque de Lyon" porte :
  | horaires           | Mo-Fr 09:00-12:00 |
  | telephone          | +33478000000      |
  | adresse.code_insee | 69123             |

## Règle: Les colonnes du fichier sont celles du schéma national, dans son ordre

> Les lieux exportés suivent le schéma national des lieux de médiation
> numérique : un fichier CSV dont chaque valeur est entre guillemets.

### Scénario: L'en-tête liste les colonnes du schéma

* Étant donné les lieux au format du schéma :
  | id | nom                 | commune | code_postal | adresse       |
  | 1  | Médiathèque de Lyon | Lyon    | 69001       | 1 rue Molière |
* Quand je mets les lieux au format CSV
* Alors les colonnes du fichier sont :
  | id                              |
  | pivot                           |
  | nom                             |
  | commune                         |
  | code_postal                     |
  | code_insee                      |
  | adresse                         |
  | complement_adresse              |
  | latitude                        |
  | longitude                       |
  | typologie                       |
  | telephone                       |
  | courriels                       |
  | site_web                        |
  | horaires                        |
  | presentation_resume             |
  | presentation_detail             |
  | source                          |
  | itinerance                      |
  | date_maj                        |
  | services                        |
  | publics_specifiquement_adresses |
  | prise_en_charge_specifique      |
  | frais_a_charge                  |
  | dispositif_programmes_nationaux |
  | formations_labels               |
  | autres_formations_labels        |
  | modalites_acces                 |
  | modalites_accompagnement        |
  | fiche_acces_libre               |
  | prise_rdv                       |

## Règle: Chaque lieu occupe une ligne

### Scénario: Deux lieux donnent deux lignes après l'en-tête

* Étant donné les lieux au format du schéma :
  | id | nom                   | commune | code_postal | adresse        | services                           |
  | 1  | Médiathèque de Lyon   | Lyon    | 69001       | 1 rue Molière  | Aide aux démarches administratives |
  | 2  | France Services Bourg | Bourg   | 01000       | 3 place Carriat |                                   |
* Quand je mets les lieux au format CSV
* Alors le fichier compte 2 lieux
* Et la ligne du lieu "1" contient :
  | nom         | Médiathèque de Lyon                |
  | code_postal | 69001                              |
  | services    | Aide aux démarches administratives |
  | telephone   |                                    |

## Règle: Les guillemets et retours à la ligne ne cassent pas le fichier

> Le nom, l'adresse et les horaires perdent leurs guillemets et leurs retours
> à la ligne ; la présentation garde ses guillemets sous une forme qui ne
> ferme pas la valeur.

### Scénario: Un nom et une présentation saisis avec des guillemets et des retours à la ligne

* Étant donné les lieux au format du schéma :
  | id | nom                       | commune | code_postal | adresse              | presentation_resume         |
  | 1  | Le "Cyber"\nespace        | Lyon    | 69001       | 1  rue   Molière     | Un lieu "ouvert"\nà tous    |
* Quand je mets les lieux au format CSV
* Alors la ligne du lieu "1" contient :
  | nom                 | Le Cyberespace          |
  | adresse             | 1 rue Molière           |
  | presentation_resume | Un lieu ＂ouvert＂à tous |

## Règle: Les informations hors du schéma s'ajoutent en dernières colonnes

### Scénario: Un champ propre à une source est exporté après les colonnes du schéma

* Étant donné les lieux au format du schéma :
  | id | nom                 | commune | code_postal | adresse       | structure_porteuse |
  | 1  | Médiathèque de Lyon | Lyon    | 69001       | 1 rue Molière | Ville de Lyon      |
  | 2  | Espace de Bron      | Bron    | 69500       | 2 rue Vaillant |                   |
* Quand je mets les lieux au format CSV
* Alors la dernière colonne du fichier est "structure_porteuse"
* Et la ligne du lieu "1" contient :
  | structure_porteuse | Ville de Lyon |
* Et la ligne du lieu "2" contient :
  | structure_porteuse |  |
