# Fonctionnalité: Écrire à l'équipe de la cartographie

> Le formulaire de contact transmet une demande à l'équipe de la cartographie,
> qui répond à l'adresse e-mail donnée.

## Règle: Le prénom, le nom, l'e-mail, le statut et le type de demande sont obligatoires

### Scénario: Une demande complète est acceptée

* Étant donné une demande de contact de "Jeanne Martin"
* Quand j'envoie la demande de contact
* Alors la demande de contact est acceptée

### Scénario: Une demande sans prénom ni type de demande est refusée

* Étant donné une demande de contact de "Jeanne Martin"
* Et la demande de contact porte :
  | prenom      |  |
  | typeDemande |  |
* Quand j'envoie la demande de contact
* Alors la demande de contact est refusée :
  | Le champ prénom est obligatoire          |
  | Le champ type de demande est obligatoire |

## Règle: Le statut et le type de demande se choisissent dans une liste

### Scénario: Un statut hors de la liste est refusé

* Étant donné une demande de contact de "Jeanne Martin"
* Et la demande de contact porte :
  | statut | Médiatrice numérique |
* Quand j'envoie la demande de contact
* Alors la demande de contact est refusée :
  | Le champ statut est obligatoire |

### Scénario: Un type de demande hors de la liste est refusé

* Étant donné une demande de contact de "Jeanne Martin"
* Et la demande de contact porte :
  | typeDemande | Question |
* Quand j'envoie la demande de contact
* Alors la demande de contact est refusée :
  | Le champ type de demande est obligatoire |

## Règle: L'équipe répond à une adresse e-mail valide

### Scénario: Une adresse e-mail invalide est refusée

* Étant donné une demande de contact de "Jeanne Martin"
* Et la demande de contact porte :
  | email | jeanne.martin |
* Quand j'envoie la demande de contact
* Alors la demande de contact est refusée :
  | Adresse e-mail invalide. Exemple : nom@domaine.fr |

## Règle: La page concernée est facultative, mais doit être un lien valide si elle est donnée

### Scénario: Une demande sans page concernée est acceptée

* Étant donné une demande de contact de "Jeanne Martin"
* Et la demande de contact porte :
  | pageUrl |  |
* Quand j'envoie la demande de contact
* Alors la demande de contact est acceptée

### Scénario: Une page concernée qui n'est pas un lien est refusée

* Étant donné une demande de contact de "Jeanne Martin"
* Et la demande de contact porte :
  | pageUrl | la page de Lyon |
* Quand j'envoie la demande de contact
* Alors la demande de contact est refusée :
  | URL invalide. Exemple : https://cartographie.societenumerique.gouv.fr/lieux |

## Règle: Chaque texte a une longueur maximale

### Scénario: Une description de 5 000 caractères est acceptée

* Étant donné une demande de contact de "Jeanne Martin"
* Et le champ "description" de la demande de contact compte 5000 caractères
* Quand j'envoie la demande de contact
* Alors la demande de contact est acceptée

### Plan du Scénario: Un texte trop long est refusé

* Étant donné une demande de contact de "Jeanne Martin"
* Et le champ "<champ>" de la demande de contact compte <longueur> caractères
* Quand j'envoie la demande de contact
* Alors la demande de contact est refusée :
  | <message> |

#### Exemples:

  | champ       | longueur | message                                              |
  | prenom      | 501      | Le prénom ne doit pas dépasser 500 caractères        |
  | nom         | 501      | Le nom ne doit pas dépasser 500 caractères           |
  | description | 5001     | La description ne doit pas dépasser 5 000 caractères |

## Règle: L'équipe sait de quoi il s'agit et à qui répondre

### Scénario: Le message reçu annonce le type de demande et la personne

* Étant donné une demande de contact de "Jeanne Martin"
* Quand j'envoie la demande de contact
* Alors l'équipe reçoit un message "[Cartographie] Bug — Jeanne Martin", auquel elle répond à "jeanne.martin@example.org"

### Scénario: Une demande refusée n'est pas transmise

* Étant donné une demande de contact de "Jeanne Martin"
* Et la demande de contact porte :
  | email | jeanne.martin |
* Quand j'envoie la demande de contact
* Alors l'équipe ne reçoit aucun message de contact
