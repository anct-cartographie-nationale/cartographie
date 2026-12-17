# Fonctionnalité: Consulter le plan du site

> Le plan du site donne accès à toutes les pages depuis une seule, sans passer
> par la carte ni par la recherche. Les moteurs de recherche reçoivent la même
> liste.

## Contexte:

* Étant donné un site qui contient les pages :
  | adresse           | titre                    |
  | ----------------- | ------------------------ |
  | /                 | Carte de France          |
  | /lieux            | Liste des lieux - France |
  | /mentions-legales | Mentions légales         |
* Et la région "Bretagne" qui contient le département "Finistère"

## Règle: Chaque page du site est dans le plan

### Scénario: Retrouver les mentions légales

* Quand je consulte le plan du site
* Alors la rubrique "Informations" contient "/mentions-legales"

### Scénario: Retrouver la liste des lieux

* Quand je consulte le plan du site
* Alors la rubrique "Recherche" contient "/lieux"

## Règle: Un département est rangé sous sa région

### Scénario: Retrouver un département

* Quand je consulte le plan du site
* Alors la région "/bretagne" contient le département "/bretagne/finistere"

## Règle: Les moteurs de recherche connaissent aussi la liste des lieux de chaque territoire

> Le plan n'affiche que la carte d'un territoire, qui mène à sa liste.

### Scénario: Référencer la liste des lieux d'un département

* Quand un moteur de recherche lit les adresses du site
* Alors il trouve "/bretagne/finistere"
* Et il trouve "/bretagne/finistere/lieux"
