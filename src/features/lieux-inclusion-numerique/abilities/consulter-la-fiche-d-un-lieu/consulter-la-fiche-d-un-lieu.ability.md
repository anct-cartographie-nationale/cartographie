# Fonctionnalité: Consulter la fiche d'un lieu

> La fiche d'un lieu présente ses horaires, dit s'il est ouvert en ce moment
> et indique si ses informations sont assez récentes pour être fiables.

## Règle: La fiche s'ouvre par l'identifiant du lieu, même ancien

> Les liens partagés avant la reprise des données portent l'ancien identifiant
> de la cartographie : ils mènent toujours à la fiche du lieu.

### Scénario: La fiche est trouvée par l'identifiant présent dans l'adresse de la page

* Étant donné les lieux :
  | id                         | ancien identifiant | nom                 | code INSEE |
  | médiathèque-lyon_a1b2      | 6403               | Médiathèque de Lyon | 69123      |
* Quand j'ouvre la fiche du lieu "médiathèque-lyon_a1b2"
* Alors la fiche présente le lieu "Médiathèque de Lyon"
* Quand j'ouvre la fiche du lieu "6403"
* Alors la fiche présente le lieu "Médiathèque de Lyon"
* Quand j'ouvre la fiche du lieu "inconnu"
* Alors aucune fiche n'est trouvée

## Règle: Les horaires de la semaine se lisent jour par jour

### Scénario: Des horaires en journée continue et en demi-journées

* Quand je lis les horaires "Mo-Fr 09:00-12:00,14:00-18:00; Sa 10:00-12:00" d'un lieu de la commune "69123" la semaine du lundi 14 décembre 2026
* Alors les horaires affichés sont :
  | jour     | horaires                 |
  | lundi    | 09:00-12:00, 14:00-18:00 |
  | mardi    | 09:00-12:00, 14:00-18:00 |
  | mercredi | 09:00-12:00, 14:00-18:00 |
  | jeudi    | 09:00-12:00, 14:00-18:00 |
  | vendredi | 09:00-12:00, 14:00-18:00 |
  | samedi   | 10:00-12:00              |
  | dimanche |                          |

### Scénario: Des horaires illisibles ne sont pas affichés

* Quand je lis les horaires "tous les jours sauf le dimanche" d'un lieu de la commune "69123" la semaine du lundi 14 décembre 2026
* Alors aucun horaire n'est affiché

## Règle: La fiche dit si le lieu est ouvert et quand cela change

> Les horaires s'entendent à l'heure du lieu, quel que soit le fuseau horaire
> de la personne qui consulte la fiche.

### Scénario: Un lundi à 10 h, le lieu ouvert le matin ferme à midi

* Quand je consulte le "2026-12-14T10:00+01:00" la fiche d'un lieu de la commune "69123" ouvert "Mo-Fr 09:00-12:00,14:00-18:00"
* Alors le lieu est ouvert jusqu'à "12:00"

### Scénario: Un lundi à 13 h, le lieu rouvre l'après-midi

* Quand je consulte le "2026-12-14T13:00+01:00" la fiche d'un lieu de la commune "69123" ouvert "Mo-Fr 09:00-12:00,14:00-18:00"
* Alors le lieu est fermé et ouvre "aujourd’hui" à "14:00"

### Scénario: Un samedi, le lieu ouvert en semaine rouvre lundi

* Quand je consulte le "2026-12-19T11:00+01:00" la fiche d'un lieu de la commune "69123" ouvert "Mo-Fr 09:00-12:00"
* Alors le lieu est fermé et ouvre "lundi" à "09:00"

### Scénario: À 6 h 15 à Paris, le lieu de La Réunion est ouvert car il y est 9 h 15

* Quand je consulte le "2026-12-15T06:15+01:00" la fiche d'un lieu de la commune "97411" ouvert "Mo-Fr 08:30-12:00"
* Alors le lieu est ouvert jusqu'à "12:00"

### Scénario: À 9 h 15 à Paris, le lieu de Guyane ouvre à 8 h, heure de Cayenne

* Quand je consulte le "2026-12-15T09:15+01:00" la fiche d'un lieu de la commune "97302" ouvert "Mo-Fr 08:00-12:00"
* Alors le lieu est fermé et ouvre "aujourd’hui" à "08:00"

## Règle: La fraîcheur des informations dépend de l'ancienneté de leur dernière mise à jour

> Moins de 6 mois : à jour ; de 6 à 12 mois : à surveiller ; de 12 à 18 mois :
> à vérifier ; au-delà, ou si la date est inconnue : à actualiser.

### Scénario: Les niveaux de fraîcheur au 14 décembre 2026

* Quand j'évalue au "2026-12-14" la fraîcheur d'informations mises à jour le :
  | 2026-10-01 |
  | 2026-03-01 |
  | 2025-09-01 |
  | 2024-12-01 |
  | 1970-01-01 |
  |            |
* Alors les informations sont :
  | À jour        |
  | À surveiller  |
  | À vérifier    |
  | À actualiser  |
  | À actualiser  |
  | À actualiser  |

### Scénario: Une date de mise à jour inconnue est expliquée

* Quand j'évalue au "2026-12-14" la fraîcheur d'informations sans date de mise à jour
* Alors l'explication est "Date de dernière mise à jour inconnue. Une mise à jour est recommandée pour que les informations restent fiables sur la cartographie."

## Règle: L'origine des informations cite la date et la source de la mise à jour

### Scénario: Une mise à jour faite depuis la Coop

* Quand je décris l'origine d'informations mises à jour le "01/10/2026" via "Coop numérique"
* Alors l'origine affichée est "Mise à jour le 01/10/2026 · Via la Coop"

### Scénario: Une source sans date connue

* Quand je décris l'origine d'informations sans date via "Hinaura"
* Alors l'origine affichée est "Via Hinaura"
