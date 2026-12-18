# Fonctionnalité: Présenter l'en-tête de la cartographie

> L'en-tête porte le nom et le logo de la cartographie, ou ceux de la
> structure qui l'intègre, un lien vers l'intégration de la carte et, sur
> petit écran, le menu des filtres.

## Règle: Le logo et le nom ramènent à l'accueil en gardant les filtres choisis

> Le retour à l'accueil conserve les filtres et oublie seulement la page de la
> liste consultée.

### Scénario: Revenir à l'accueil depuis la deuxième page d'une liste filtrée

* Étant donné un en-tête dont l'accueil est "/"
* Quand je reviens à l'accueil avec les filtres "services=Aide&page=2"
* Alors l'accueil s'ouvre à l'adresse "/?services=Aide"

## Règle: Une structure qui intègre la carte y met son nom, son logo et son adresse d'accueil

> Ces informations viennent de la configuration de l'intégration : la
> cartographie nationale garde les siennes par défaut.

### Scénario: Une structure présente la carte de son département

* Étant donné l'en-tête configuré avec :
  | nom     | Cartographie du Cher        |
  | logo    | https://example.fr/cher.svg |
  | accueil | /centre-val-de-loire/cher   |
* Alors l'en-tête présente :
  | nom     | Cartographie du Cher        |
  | logo    | https://example.fr/cher.svg |
  | accueil | /centre-val-de-loire/cher   |

### Scénario: Sans adresse d'accueil, le logo ramène à la carte de France

* Étant donné l'en-tête configuré avec :
  | nom | Cartographie du Cher |
* Quand je reviens à l'accueil sans filtre
* Alors l'accueil s'ouvre à l'adresse "/"

### Scénario: Une intégration sans nom ni logo n'affiche aucune marque

* Étant donné un en-tête sans nom ni logo
* Alors l'en-tête n'affiche aucune marque

## Règle: Dans une iframe, l'en-tête garde la recherche et les filtres, sans la marque ni le lien d'intégration

> Le site tiers qui intègre la carte porte sa propre marque, et le lien
> d'intégration n'y a pas d'objet. La recherche, les filtres et l'aide restent.

### Scénario: La cartographie nationale intégrée dans une iframe

* Étant donné l'en-tête configuré avec :
  | nom         | Lieux d'inclusion numérique |
  | logo        | /images/app-logo.svg        |
  | accueil     | /                           |
  | intégration | /integrer                   |
* Quand la cartographie s'affiche dans une iframe
* Alors l'en-tête n'affiche aucune marque
* Et l'en-tête n'a pas de lien d'intégration

## Règle: Sur petit écran, les filtres s'ouvrent depuis le menu de l'en-tête

> Cette règle tient à l'affichage : une story d'interaction de l'application du
> web component l'exécute dans un navigateur.

## Règle: Sur petit écran, le menu est en haut à droite, l'aide et le lien d'intégration en dessous

> Une page sans filtres n'a pas de bouton de menu : il n'ouvrirait rien.
> Cette règle tient à l'affichage : les stories d'interaction de l'en-tête et de
> l'application du web component l'exécutent dans un navigateur.
