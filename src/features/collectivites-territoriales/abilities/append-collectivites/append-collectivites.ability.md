# Fonctionnalité: Rattacher un lieu à sa région et à son département

> Les pages de la cartographie sont organisées par région puis par
> département. Chaque lieu y est rangé d'après le code INSEE de sa commune.

## Règle: Le département se lit dans le code INSEE de la commune

> Les deux premiers caractères du code INSEE désignent le département en
> métropole et en Corse, les trois premiers en outre-mer.

### Scénario: Des lieux de métropole, de Corse et d'outre-mer sont rattachés

* Quand je rattache des lieux situés dans les communes :
  | code INSEE |
  | 69123      |
  | 2A004      |
  | 97411      |
* Alors les lieux sont rattachés à :
  | code INSEE | département   | région               |
  | 69123      | rhone         | auvergne-rhone-alpes |
  | 2A004      | corse-du-sud  | corse                |
  | 97411      | la-reunion    | la-reunion           |

## Règle: Un code INSEE inconnu ne rattache le lieu à aucune page

### Scénario: Un lieu sans département connu reste hors des pages territoriales

* Quand je rattache des lieux situés dans les communes :
  | code INSEE |
  | 99999      |
* Alors les lieux sont rattachés à :
  | code INSEE | département | région |
  | 99999      |             |        |
