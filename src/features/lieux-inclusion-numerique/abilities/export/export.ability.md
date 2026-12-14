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
