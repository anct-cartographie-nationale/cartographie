# Fonctionnalité: Me situer sur la carte

> Le bouton de géolocalisation liste les lieux proches de la position de la
> personne, si son navigateur la partage.

## Règle: Ma position ouvre la liste des lieux autour de moi, filtres conservés

> La liste annonce alors « les lieux les plus proches de votre position » et
> reçoit le focus, pour les personnes qui naviguent au clavier ou avec un
> lecteur d'écran.

### Scénario: Une position partagée liste les lieux proches

* Étant donné que je consulte les lieux avec les filtres "services=Aide&page=2"
* Quand mon navigateur partage la position 47.081, 2.398
* Alors la liste des lieux proches "/autour?services=Aide&lat=47.081&lng=2.398&geolocalise=1" reçoit le focus

## Règle: Un navigateur sans géolocalisation le dit, sans quitter la page

### Scénario: Mon navigateur ne sait pas me localiser

* Quand je me géolocalise avec un navigateur sans géolocalisation
* Alors la page reste la même et affiche "La géolocalisation n’est pas supportée par ce navigateur."

## Règle: Une position refusée ou introuvable le dit, sans quitter la page

### Scénario: Je refuse de partager ma position

* Quand je me géolocalise sans que ma position soit trouvée
* Alors la page reste la même et affiche "Impossible de vous géolocaliser."
