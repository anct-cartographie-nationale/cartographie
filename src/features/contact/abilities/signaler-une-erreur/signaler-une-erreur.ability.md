# Fonctionnalité: Signaler une erreur sur un lieu

> Depuis la fiche d'un lieu, une personne qui repère une information inexacte
> peut la corriger elle-même sur l'outil qui gère le lieu, ou la signaler sans
> compte à l'équipe de la cartographie.

## Règle: Le lieu se corrige sur La Coop ou sur Mon Inclusion Numérique

### Scénario: Les liens de correction désignent le lieu sur chaque outil

* Quand je choisis de corriger le lieu "6403"
* Alors les liens de correction sont :
  | outil                   | lien                                                                 |
  | La Coop                 | https://coop-numerique.anct.gouv.fr/coop/lieux-activite/registre/6403 |
  | Mon Inclusion Numérique | https://mon.inclusion-numerique.anct.gouv.fr/lieu/6403               |

### Scénario: Un identifiant qui contient des caractères spéciaux reste un seul segment du lien

* Quand je choisis de corriger le lieu "Médiathèque/Lyon"
* Alors les liens de correction sont :
  | outil                   | lien                                                                                       |
  | La Coop                 | https://coop-numerique.anct.gouv.fr/coop/lieux-activite/registre/M%C3%A9diath%C3%A8que%2FLyon |
  | Mon Inclusion Numérique | https://mon.inclusion-numerique.anct.gouv.fr/lieu/M%C3%A9diath%C3%A8que%2FLyon               |

## Règle: Un signalement désigne au moins une information inexacte parmi celles proposées

### Scénario: Un signalement de l'adresse, sans précision ni e-mail, est accepté

* Étant donné un signalement sur le lieu "Bibliothèque de Vienne"
* Quand j'envoie le signalement
* Alors le signalement est accepté

### Scénario: Un signalement sans information inexacte est refusé

* Étant donné un signalement sur le lieu "Bibliothèque de Vienne"
* Et les informations inexactes signalées sont ""
* Quand j'envoie le signalement
* Alors le signalement est refusé : "Sélectionnez au moins une information inexacte"

### Scénario: Une information qui n'est pas proposée est refusée

* Étant donné un signalement sur le lieu "Bibliothèque de Vienne"
* Et les informations inexactes signalées sont "Adresse, Couleur de la façade"
* Quand j'envoie le signalement
* Alors le signalement est refusé

## Règle: L'e-mail est facultatif, mais doit être valide s'il est donné

### Scénario: Un e-mail valide permet de répondre à la personne

* Étant donné un signalement sur le lieu "Bibliothèque de Vienne"
* Et l'e-mail de la personne est "jeanne@example.org"
* Quand j'envoie le signalement
* Alors le signalement est accepté

### Scénario: Un e-mail invalide est refusé

* Étant donné un signalement sur le lieu "Bibliothèque de Vienne"
* Et l'e-mail de la personne est "jeanne"
* Quand j'envoie le signalement
* Alors le signalement est refusé : "Adresse e-mail invalide. Exemple : nom@domaine.fr"

## Règle: La précision ne dépasse pas 5 000 caractères

### Scénario: Une précision de 5 001 caractères est refusée

* Étant donné un signalement sur le lieu "Bibliothèque de Vienne"
* Et une précision de 5001 caractères
* Quand j'envoie le signalement
* Alors le signalement est refusé : "La précision ne doit pas dépasser 5 000 caractères"

## Règle: Le lien du lieu signalé est une page web

> Le lien est repris dans le message envoyé à l'équipe : il ne peut pas
> contenir de script.

### Scénario: Un lien qui exécute un script est refusé

* Étant donné un signalement sur le lieu "Bibliothèque de Vienne"
* Et le lien du lieu signalé est "javascript:alert(1)"
* Quand j'envoie le signalement
* Alors le signalement est refusé

## Règle: L'équipe sait quel lieu corriger, et peut répondre à qui a laissé son e-mail

### Scénario: Le message reçu nomme le lieu et permet de répondre

* Étant donné un signalement sur le lieu "Bibliothèque de Vienne"
* Et l'e-mail de la personne est "jeanne@example.org"
* Quand j'envoie le signalement
* Alors l'équipe reçoit un signalement "[Cartographie] Erreur signalée — Bibliothèque de Vienne", auquel elle répond à "jeanne@example.org"

### Scénario: Le message d'un signalement sans e-mail n'a pas d'adresse de réponse

* Étant donné un signalement sur le lieu "Bibliothèque de Vienne"
* Quand j'envoie le signalement
* Alors l'équipe reçoit un signalement "[Cartographie] Erreur signalée — Bibliothèque de Vienne", auquel elle ne peut pas répondre
