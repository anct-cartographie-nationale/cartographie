# Fonctionnalité: Lister les lieux d'inclusion numérique

> La liste présente les lieux d'un territoire, ou ceux qui entourent une
> adresse, une position ou le centre de la carte, page par page.

## Règle: La liste est classée par nom et découpée en pages

### Scénario: La deuxième page de deux lieux ne présente que le troisième lieu

* Étant donné les lieux :
  | nom                     | code INSEE |
  | Tiers-lieu de Marseille | 13055      |
  | France Services Bourg   | 01053      |
  | Médiathèque de Lyon     | 69123      |
* Quand je liste les lieux, page 2 par pages de 2
* Alors les lieux listés sont "Tiers-lieu de Marseille"
* Et la liste compte 3 lieux au total

## Règle: Un lieu de la liste ne porte que ce que la liste affiche

### Scénario: Les services d'un lieu ne sont pas transmis à la liste

* Étant donné les lieux :
  | id | nom                 | code INSEE | services                           | téléphone    |
  | 1  | Médiathèque de Lyon | 69123      | Aide aux démarches administratives | +33478000000 |
* Quand je liste les lieux, page 1 par pages de 10
* Alors le lieu listé "Médiathèque de Lyon" porte :
  | id                 | 1            |
  | telephone          | +33478000000 |
  | adresse.code_insee | 69123        |
* Et le lieu listé "Médiathèque de Lyon" ne porte pas de services

## Règle: Autour d'un point, les lieux les plus proches viennent en premier

> Les lieux sans coordonnées ne peuvent pas être situés : ils ne figurent pas
> dans la liste des lieux proches.

### Scénario: Autour de la place Bellecour, Lyon passe avant Villeurbanne puis Bourg

* Étant donné les lieux :
  | nom                     | code INSEE | latitude | longitude |
  | France Services Bourg   | 01053      | 46.2052  | 5.2255    |
  | Espace de Villeurbanne  | 69266      | 45.7719  | 4.8902    |
  | Médiathèque de Lyon     | 69123      | 45.7578  | 4.8320    |
  | Lieu sans coordonnées   | 69123      |          |           |
* Quand je liste les lieux autour de la position 45.7578, 4.8320
* Alors les lieux listés sont "Médiathèque de Lyon, Espace de Villeurbanne, France Services Bourg"

## Règle: Le titre de la liste des lieux proches dit combien de lieux et autour de quoi

### Scénario: Les titres selon le nombre de lieux et le point de recherche

* Quand je titre des listes de lieux proches :
  | lieux | adresse          | géolocalisé |
  | 0     |                  |             |
  | 1     | 2 rue de la Paix |             |
  | 12    |                  | 1           |
* Alors les titres sont :
  | Aucun lieu trouvé autour du centre de la carte  |
  | Le lieu le plus proche de 2 rue de la Paix      |
  | Les 12 lieux les plus proches de votre position |

## Règle: Autour du centre de la carte, la liste annonce le lieu le plus proche

> Ce message est destiné aux lecteurs d'écran : quand la carte bouge, la liste
> change sans que la personne l'ait demandé.

### Scénario: Le lieu le plus proche du centre de la carte est annoncé avec sa commune

* Étant donné les lieux :
  | nom                 | code INSEE | commune | latitude | longitude |
  | Médiathèque de Lyon | 69123      | Lyon    | 45.7578  | 4.8320    |
* Quand je liste les lieux autour du centre de la carte en 45.7578, 4.8320
* Alors la liste annonce "Liste triée autour du centre de la carte. Lieu le plus proche : Médiathèque de Lyon, à Lyon."

### Scénario: Autour d'une adresse recherchée, rien n'est annoncé

* Étant donné les lieux :
  | nom                 | code INSEE | commune | latitude | longitude |
  | Médiathèque de Lyon | 69123      | Lyon    | 45.7578  | 4.8320    |
* Quand je liste les lieux autour de l'adresse "Place Bellecour" en 45.7578, 4.8320
* Alors la liste n'annonce rien

## Règle: La distance au lieu s'écrit en mètres sous le kilomètre, en kilomètres au-delà

### Scénario: Les distances affichées

* Quand j'affiche les distances en kilomètres :
  | 0.004   |
  | 0.25    |
  | 3.14159 |
* Alors les distances s'écrivent :
  | à moins de 10 m |
  | à 250 m         |
  | à 3,1 km        |

## Règle: Le fil d'Ariane des lieux proches remonte à la région et au département de la commune

### Scénario: Autour d'une adresse de Lyon, le fil passe par Auvergne-Rhône-Alpes et le Rhône

* Quand je consulte les lieux proches de la commune "69123" avec les filtres "services=Aide aux démarches administratives"
* Alors le fil d'Ariane est :
  | libellé              | lien                                                                                |
  | France               | /?services=Aide+aux+d%C3%A9marches+administratives                                  |
  | Auvergne-Rhône-Alpes | /auvergne-rhone-alpes?services=Aide+aux+d%C3%A9marches+administratives              |
  | Rhône                | /auvergne-rhone-alpes/rhone?services=Aide+aux+d%C3%A9marches+administratives        |
  | À proximité          |                                                                                     |

## Règle: Un lieu se retrouve par son identifiant, même ancien

> Les liens partagés avant la reprise des données portent l'ancien identifiant
> de la cartographie : ils mènent toujours au lieu.

### Scénario: Un lieu est retrouvé par son identifiant ou par son ancien identifiant

* Étant donné les lieux :
  | id                        | ancien identifiant | nom                 | code INSEE |
  | mediatheque-lyon_a1b2     | 6403               | Médiathèque de Lyon | 69123      |
* Quand je cherche le lieu "mediatheque-lyon_a1b2"
* Alors le lieu trouvé est "Médiathèque de Lyon"
* Quand je cherche le lieu "6403"
* Alors le lieu trouvé est "Médiathèque de Lyon"
* Quand je cherche le lieu "inconnu"
* Alors aucun lieu n'est trouvé
