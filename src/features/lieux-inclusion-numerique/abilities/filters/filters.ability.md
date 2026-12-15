# Fonctionnalité: Filtrer les lieux d'inclusion numérique

> Les filtres s'écrivent dans l'adresse de la page : une liste ou une carte
> filtrée se partage telle quelle. Leur effet sur les lieux est spécifié par le
> compte, la liste, l'export et la carte des lieux.

## Règle: Les besoins, les publics, les dispositifs et les territoires prioritaires se cochent

> Plusieurs valeurs d'un même filtre retiennent les lieux qui proposent l'une
> ou l'autre ; des filtres différents se cumulent.

### Scénario: Les valeurs cochées s'écrivent dans l'adresse, séparées par des virgules

* Quand je coche les valeurs "Aide aux démarches administratives, Utilisation sécurisée du numérique"
* Alors le filtre de l'adresse est "Aide aux démarches administratives,Utilisation sécurisée du numérique"

### Scénario: Les valeurs d'un filtre de l'adresse sont cochées

* Quand j'ouvre un filtre dont l'adresse porte "Jeunes,Seniors"
* Alors les valeurs cochées sont "Jeunes, Seniors"

## Règle: La disponibilité se filtre par gratuité, prise de rendez-vous en ligne, ouverture et source

> « Ouvert actuellement » retient l'heure de la demande, arrondie au quart
> d'heure ; « ouvert le week-end » retient les lieux ouverts le samedi ou le
> dimanche qui viennent.

### Scénario: À 10 h 37, « ouvert actuellement » retient 10 h 30

* Étant donné nous sommes le "2026-12-14T10:37:12+01:00"
* Quand je coche « ouvert actuellement »
* Alors l'adresse retient les lieux ouverts le "2026-12-14T09:30:00.000Z"

## Règle: Valider des filtres inchangés ne recharge pas la page

### Scénario: Valider les besoins déjà choisis ne recharge pas la page

* Étant donné un filtre dont l'adresse porte "Aide aux démarches administratives"
* Quand je valide les valeurs "Aide aux démarches administratives"
* Alors la page n'est pas rechargée

### Scénario: Cocher un besoin de plus recharge la page

* Étant donné un filtre dont l'adresse porte "Aide aux démarches administratives"
* Quand je valide les valeurs "Aide aux démarches administratives, Utilisation sécurisée du numérique"
* Alors la page est rechargée

## Règle: Chaque filtre affiche le nombre de valeurs choisies

### Scénario: Deux publics et une prise en charge font trois valeurs choisies

* Quand je compte les valeurs choisies "Jeunes,Seniors" et "Surdité"
* Alors 3 valeurs sont choisies
