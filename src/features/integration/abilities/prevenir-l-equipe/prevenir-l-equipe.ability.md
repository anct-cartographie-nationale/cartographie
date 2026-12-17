# Fonctionnalité: Prévenir l'équipe d'une nouvelle intégration

> L'équipe de la cartographie est prévenue par un message quand une personne
> récupère une intégration, pour l'accompagner si besoin. Une même personne
> qui essaie plusieurs formes ne la sollicite pas à chaque essai.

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

## Règle: L'équipe peut répondre à la personne qui intègre la cartographie

### Scénario: Une demande sans adresse e-mail est refusée

* Étant donné une demande d'intégration sans adresse e-mail
* Quand la demande d'intégration est envoyée
* Alors la demande d'intégration est refusée : "Adresse e-mail invalide. Exemple : nom@domaine.fr"

### Scénario: Une demande avec une adresse e-mail invalide est refusée

* Étant donné une demande d'intégration de "jeanne"
* Quand la demande d'intégration est envoyée
* Alors la demande d'intégration est refusée : "Adresse e-mail invalide. Exemple : nom@domaine.fr"

## Règle: La couleur principale du web component est facultative

### Scénario: Un web component sans couleur principale est accepté

* Étant donné une demande d'intégration de "jeanne@example.org"
* Quand la demande d'intégration est envoyée
* Alors la demande d'intégration est acceptée

## Règle: Le titre du web component ne dépasse pas 500 caractères

### Scénario: Un titre de 501 caractères est refusé

* Étant donné une demande d'intégration de "jeanne@example.org"
* Et le titre du web component compte 501 caractères
* Quand la demande d'intégration est envoyée
* Alors la demande d'intégration est refusée : "Le titre ne doit pas dépasser 500 caractères"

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
