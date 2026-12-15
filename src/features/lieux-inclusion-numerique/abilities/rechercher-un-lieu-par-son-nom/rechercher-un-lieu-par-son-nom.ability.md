# Fonctionnalité: Rechercher un lieu par son nom

> La barre de recherche propose les lieux dont le nom contient le texte saisi,
> à côté des adresses et des médiateurs.

## Règle: La recherche d'un lieu par son nom ignore les majuscules et propose au plus dix lieux

### Scénario: Une recherche en majuscules trouve le lieu

* Étant donné les lieux :
  | nom                    | code INSEE |
  | Médiathèque de Lyon    | 69123      |
  | Espace de Villeurbanne | 69266      |
* Quand je recherche les lieux dont le nom contient "LYON"
* Alors la recherche propose "Médiathèque de Lyon"

### Scénario: Une recherche trop large ne propose que les dix premiers lieux

* Étant donné les lieux :
  | nom          | code INSEE |
  | Espace 01    | 69123      |
  | Espace 02    | 69123      |
  | Espace 03    | 69123      |
  | Espace 04    | 69123      |
  | Espace 05    | 69123      |
  | Espace 06    | 69123      |
  | Espace 07    | 69123      |
  | Espace 08    | 69123      |
  | Espace 09    | 69123      |
  | Espace 10    | 69123      |
  | Espace 11    | 69123      |
* Quand je recherche les lieux dont le nom contient "espace"
* Alors la recherche propose "Espace 01, Espace 02, Espace 03, Espace 04, Espace 05, Espace 06, Espace 07, Espace 08, Espace 09, Espace 10"
