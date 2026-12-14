# Fonctionnalité: Intégrer la cartographie sur un site

> Une collectivité ou une structure choisit un territoire, une vue et une
> forme d'intégration : un lien, un QR code, une iframe ou un web component.
> L'équipe de la cartographie est prévenue de chaque nouvelle intégration.

## Règle: Le territoire choisi donne la page, le filtre et le cadrage de la carte

> Une commune et une intercommunalité s'ouvrent sur la page de leur
> département ; une intercommunalité se rattache au département où se
> trouvent la plupart de ses communes.

### Scénario: Les territoires d'une région, d'un département, d'une commune et d'une intercommunalité

* Quand je choisis les territoires :
  | type          | code      | nom                      | communes                |
  | région        | 84        | Auvergne-Rhône-Alpes     |                         |
  | département   | 69        | Rhône                    |                         |
  | commune       | 69123     | Lyon                     |                         |
  | intercommunalité | 200046977 | Métropole de Lyon     | 69123, 69266, 01999     |
* Alors les territoires mènent à :
  | nom                  | page                       | filtre                          | zoom |
  | Auvergne-Rhône-Alpes | /auvergne-rhone-alpes      | regions 84                      | 8    |
  | Rhône                | /auvergne-rhone-alpes/rhone | departements 69                | 9.3  |
  | Lyon                 | /auvergne-rhone-alpes/rhone | communes 69123                 | 13   |
  | Métropole de Lyon    | /auvergne-rhone-alpes/rhone | communes 69123,69266,01999     | 11   |

## Règle: Une vue filtrée limite la carte au territoire, une vue centrée ne fait que la cadrer

> Le lien porte une campagne de mesure d'audience qui identifie le territoire
> intégré.

### Scénario: Le lien d'une vue filtrée sur Lyon

* Étant donné la commune de "Lyon" choisie pour l'intégration
* Quand je génère le lien de la vue "filtree"
* Alors le lien est "https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes/rhone?territoire_type=communes&territoires=69123&latitude=45.758&longitude=4.835&zoom=13&mtm_campaign=integrationweb&mtm_kwd=lyoncommune"

### Scénario: Le lien d'une vue centrée sur Lyon

* Étant donné la commune de "Lyon" choisie pour l'intégration
* Quand je génère le lien de la vue "centree"
* Alors le lien est "https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes/rhone?latitude=45.758&longitude=4.835&zoom=13&mtm_campaign=integrationweb&mtm_kwd=lyoncommune"

## Règle: Une iframe ouvre la cartographie en mode intégration

### Scénario: L'iframe de la vue filtrée sur Lyon

* Étant donné la commune de "Lyon" choisie pour l'intégration
* Quand je génère l'iframe de la vue "filtree"
* Alors l'iframe porte :
  | src   | https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes/rhone?territoire_type=communes&amp;territoires=69123&amp;latitude=45.758&amp;longitude=4.835&amp;zoom=13&amp;mtm_campaign=integrationweb&amp;mtm_kwd=lyoncommune&amp;integration=iframe |
  | title | Cartographie des lieux d'inclusion numérique - Lyon     |
  | allow | geolocation |

## Règle: Un web component reprend la version publiée, le territoire et la personnalisation

### Scénario: Le web component d'une vue filtrée sur Lyon

* Étant donné la commune de "Lyon" choisie pour l'intégration
* Quand je génère le web component de la vue "filtree" en version "6.37.0" sous le nom "Lieux de Lyon"
* Alors le web component porte :
  | api-url         | https://cartographie.societenumerique.gouv.fr/api |
  | app-name        | Lieux de Lyon                                      |
  | latitude        | 45.758                                             |
  | longitude       | 4.835                                              |
  | zoom            | 13                                                 |
  | territoire-type | communes                                           |
  | territoires     | 69123                                              |
  | route-initiale  | /auvergne-rhone-alpes/rhone                        |
* Et le web component charge la version "6.37.0" de la cartographie

### Scénario: Le web component d'une vue centrée ne filtre pas le territoire

* Étant donné la commune de "Lyon" choisie pour l'intégration
* Quand je génère le web component de la vue "centree" en version "6.37.0" sous le nom "Lieux de Lyon"
* Alors le web component porte :
  | api-url  | https://cartographie.societenumerique.gouv.fr/api |
  | app-name | Lieux de Lyon                                      |
  | latitude | 45.758                                             |
  | longitude | 4.835                                             |
  | zoom     | 13                                                 |

## Règle: Le texte posé sur la couleur principale reste lisible

### Scénario: Une couleur claire appelle un texte foncé, une couleur sombre un texte blanc

* Quand je choisis les couleurs principales :
  | #ffde00 |
  | #000091 |
  | #fff    |
  | violet  |
* Alors le texte s'écrit dans les couleurs :
  | #1e1e1e |
  | #ffffff |
  | #1e1e1e |
  | #ffffff |

## Règle: L'objet du message à l'équipe dit comment la carte est intégrée

### Scénario: Les objets selon la forme d'intégration

* Quand une intégration de "Lyon" est demandée sous les formes :
  | lien          |
  | qr-code       |
  | iframe        |
  | web-component |
* Alors les objets des messages sont :
  | [Cartographie] Nouvelle intégration de la cartographie via un copier / coller - Lyon |
  | [Cartographie] Nouvelle intégration de la cartographie via le QR Code - Lyon          |
  | [Cartographie] Nouvelle intégration de la cartographie via une intégration - Lyon     |
  | [Cartographie] Nouvelle intégration de la cartographie via une intégration - Lyon     |

## Règle: L'équipe n'est prévenue qu'une fois par heure pour une même personne et un même territoire

### Scénario: La même demande répétée ne prévient l'équipe qu'une fois

* Quand "jeanne@example.org" demande deux fois l'intégration de "Lyon" sous forme de "lien"
* Alors l'équipe reçoit 1 message

### Scénario: Deux territoires différents préviennent l'équipe deux fois

* Quand "jeanne@example.org" demande l'intégration de "Lyon" puis de "Villeurbanne" sous forme de "lien"
* Alors l'équipe reçoit 2 messages

### Scénario: Une demande modifiée dans l'heure part à la fin de l'heure, dans sa dernière version

* Étant donné que "jeanne@example.org" a demandé l'intégration de "Lyon" sous forme de "lien" à 10:00
* Quand elle la redemande sous forme de "qr-code" à 10:20
* Alors l'envoi est reporté à 11:00
* Quand elle la redemande sous forme de "iframe" à 10:40
* Alors aucun nouvel envoi n'est prévu
* Quand l'heure de 11:00 arrive
* Alors l'équipe est prévenue de la demande sous forme de "iframe"

### Scénario: Une demande revenue dans l'heure à sa version déjà envoyée n'est pas renvoyée

* Étant donné que "jeanne@example.org" a demandé l'intégration de "Lyon" sous forme de "lien" à 10:00
* Quand elle la redemande sous forme de "qr-code" à 10:20
* Alors l'envoi est reporté à 11:00
* Quand elle la redemande sous forme de "lien" à 10:40
* Et l'heure de 11:00 arrive
* Alors l'équipe n'est prévenue d'aucune nouvelle demande
