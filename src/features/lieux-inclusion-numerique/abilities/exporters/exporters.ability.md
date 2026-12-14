# Fonctionnalité: Mettre les lieux au format CSV du schéma national

> Les lieux exportés suivent le schéma national des lieux de médiation
> numérique : un fichier CSV dont chaque valeur est entre guillemets.

## Règle: Les colonnes sont celles du schéma national, dans son ordre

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
