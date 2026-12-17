---
status: "accepted"
date: 2026-12-17
decision-makers:
  - Marc Gavanier
---

# Stories exécutées et comparées dans la CI

## Context and Problem Statement

Les composants React n'avaient pas de test : la logique en est extraite et
testée seule, les parcours le sont de bout en bout
([ADR-0005](./0005-objets-humbles-et-tests-sans-mock.md)). Ce qui reste dans
un composant, son affichage, son accessibilité et ses réactions aux gestes,
n'était vérifié que par ces parcours, qui lisent les vraies données et
dépendent de la disponibilité de l'API.

La Coop de la médiation numérique, qui partage l'outillage de ce dépôt, exécute
ses stories dans sa CI, compare leurs captures à celles de sa branche
principale et joue ses interactions dans les stories. Le dépôt reprend cette
décision et la durcit sur l'accessibilité.

## Decision Drivers

- Les outils officiels de Storybook et de Vitest, comme la Coop, plutôt qu'un
  service tiers ou un script maison.
- Aucune doublure de module ni espion : les tests restent sans mock
  ([ADR-0005](./0005-objets-humbles-et-tests-sans-mock.md)).
- Des écrans qui s'affichent sans serveur ni réseau, pour des résultats
  stables.
- L'accessibilité vérifiée à chaque changement, pas seulement lors d'un audit.

## Considered Options

- Exécuter les stories comme des tests Vitest, comme la Coop (option retenue)
- Signaler les défauts d'accessibilité sans bloquer, comme la Coop
- Rendre la carte dans les stories des pages

## Decision Outcome

Option retenue : « Exécuter les stories comme des tests Vitest, comme la
Coop », parce que c'est la voie officielle de Storybook, qu'elle réutilise le
lanceur de tests du dépôt et qu'elle aligne les deux dépôts.

### Une story par page et par composant partagé

Chaque page d'une feature et chaque composant de la librairie d'interface a sa
story à côté de lui. Une page s'y affiche entièrement dans le navigateur : ce
qu'elle reçoit du serveur lui est passé en exemple, et ses dépendances, la
configuration de la carte, les actions et les sources de la recherche, lui sont
fournies par injection, avec des implémentations en mémoire.

### Une story qui plante ou qui viole une règle d'accessibilité bloque

Chaque story s'affiche dans un vrai navigateur et passe l'analyse d'axe. Une
erreur ou une violation fait échouer la CI. Une exception se justifie dans la
story qui la porte.

### Le thème sombre, les petits écrans et le clavier se contrôlent aussi

Axe n'analyse qu'un état de la page : le thème clair, à une seule largeur.
Comme dans la Coop, chaque story passe donc d'autres contrôles, bloquants eux
aussi :

- ses contrastes, quand le système est en thème sombre ;
- son débordement à 320 px de large, puis avec le texte espacé du critère
  WCAG 1.4.12 ; une zone qui défile en largeur compte comme un débordement ;
- ses textes, qu'un espacement plus grand ne doit pas couper ;
- ses arrêts de tabulation, qui ont tous un nom, un rôle et un contour de focus
  visible en entier ;
- son balisage : aucun texte hors d'un paragraphe, d'une liste ou d'un titre, et
  des tableaux nommés, dont les en-têtes disent ce qu'ils décrivent.

Axe vérifie en plus la taille des cibles, une règle qu'il n'active pas de
lui-même. Les contrôles traversent les shadow DOM et valent pour le site comme
pour le web component.

Le contour de focus est un `outline` ou une ombre qui n'apparaît qu'au focus :
les boutons de MapLibre signalent le leur par une ombre. Une ombre permanente
n'en est pas un, ni un contour qu'un parent coupe, sauf quand il coupe aussi
l'élément, comme un marqueur au bord de la carte. Les sources affichées par
MapLibre, un texte sans paragraphe que le dépôt n'écrit pas, sont écartées du
contrôle du balisage.

Les pages assemblées par les routes passent le même contrôle du balisage de bout
en bout, avec celui de leur zone d'en-tête. Toutes les pages du plan du site y
passent, sans liste à tenir à jour ; les pages à paramètres ont un exemple par
gabarit. Ce qu'aucun outil ne juge, comme le sens d'un lien, se vérifie à la main
avec le modèle de PR.

Le thème change là où il s'applique : le contrôle bascule le réglage du
système, et les stories du site suivent ce réglage comme le site. Le web
component, qui n'a pas de palette sombre, doit rester clair : le contrôle
simule aussi un site hôte qui a mémorisé un thème sombre.

Une seule dérogation : les courriels ne sont pas contrôlés en texte espacé à
320 px. Leurs tableaux à deux colonnes ne peuvent pas se replier sans feuille
de style que les messageries ignorent, et l'espacement du texte y dépend de la
messagerie. Tous les autres contrôles s'y appliquent.

### Un HTML invalide bloque

Le HTML de chaque story passe au validateur du W3C, comme dans la Coop. Axe ne
vérifie pas la validité du code, et le linter lit chaque fichier seul : aucun
des deux ne voit un bloc placé dans une étiquette par un autre composant.

Les écarts produits par une dépendance sont écartés par une liste qui la nomme.
Tout autre écart se corrige. Les courriels, affichés à part de la page, et les
pages assemblées par les routes ne sont pas validés.

Un écart de capture, qui ne bloque pas, n'arrête ni cette validation ni les
contrôles d'accessibilité : seule une panne de la story les arrête.

### Une interaction se teste dans la story

Les stories qui testent un comportement jouent un scénario : filtrer,
rechercher, envoyer un message, signaler une erreur, exporter, survoler un lieu
entre la liste et la carte. Les actions injectées sont remplacées par des
doublures qui affichent ce qu'elles reçoivent, et l'adresse de la page
s'affiche aussi : le test lit l'écran plutôt que d'espionner un appel. Ces
stories portent une étiquette ; elles seules entrent dans leur couverture.

### La carte n'est pas rendue dans les pages

La carte de la cartographie charge ses tuiles depuis le réseau : ses captures
ne seraient ni stables ni indépendantes d'un service tiers. Les pages
s'affichent sans elle. Les marqueurs et les contrôles de la carte s'affichent
sur une carte au style en mémoire, sans tuile.

La carte a ses propres stories. Son style et les lieux de chaque zone lui sont
fournis par injection : le produit fournit le style de carte facile et
l'appel à l'API, les stories un style en mémoire, sans tuile, et des lieux en
mémoire. Les stories y jouent le zoom, les régions et les départements, les
groupes de lieux et le survol partagé avec la liste.

L'heure figée arrête les flux qui attendent que la carte se stabilise : la
recherche autour du centre, déclenchée quand on déplace la carte, n'est
vérifiée que de bout en bout. La couche de fragilité numérique charge ses
tuiles depuis l'API : elle n'a pas de story.

### Un changement d'apparence se signale sans bloquer

Les captures d'une branche sont comparées à celles de la branche principale.
Un écart est signalé avec l'image de référence, la nouvelle et leur
différence ; la relecture seule en juge. Les références sont produites à
chaque fusion et conservées avec le run, pas dans git. L'heure est figée, les
animations arrêtées, et les indicateurs de chargement animés sont masqués.

Toutes les stories sont capturées à 1200 px de large. Cette largeur seule ne
montre pas un changement qui ne joue que sur un petit écran : les pages,
l'en-tête, le pied de page et l'application du web component sont donc capturés
aussi à 320 px, la largeur des contrôles d'accessibilité. Les petits composants
ne le sont pas : leur mise en page dépend peu de la largeur, et les pages les
montrent déjà à 320 px. Les deux captures se comparent séparément : un écart sur
l'une n'empêche pas de comparer l'autre.

Le résumé du run donne toujours le lien du rapport, avec la liste des écarts ou
l'absence de changement. Une annotation ne s'y ajoute que pour un changement ou
une capture sans référence.

### Publiés avec la documentation

Sur la branche principale, le Storybook et le rapport d'exécution des stories
rejoignent le site de documentation.

### Consequences

- Good, because une story cassée ou inaccessible se voit avant la fusion.
- Good, because un écran se teste dans un vrai navigateur sans serveur, et le
  scénario se rejoue pas à pas dans Storybook.
- Good, because les écrans des deux dépôts se testent de la même façon.
- Bad, because les contrôles d'accessibilité allongent l'exécution de chaque
  story.
- Bad, because la seconde capture allonge l'exécution des stories de pages, et
  un même changement peut se signaler deux fois.
- Bad, because une doublure peut s'écarter de l'action réelle ; seul son type
  les tient ensemble.
- Bad, because les gestes sont simulés dans la page : les parcours complets
  gardent leurs tests de bout en bout.
- Bad, because la recherche autour du centre de la carte et la couche de
  fragilité numérique restent vérifiées par les seuls parcours de bout en bout.
- Bad, because le Storybook d'une branche se télécharge depuis le run.
- Bad, because les références expirent avec la rétention des runs : après une
  longue période sans fusion, la première comparaison ne signale rien.
- Bad, because une story en échec sur la branche principale empêche de
  republier la documentation.

### Confirmation

La CI exécute toutes les stories à chaque push, avec l'analyse d'axe et les
contrôles d'accessibilité en mode bloquant, puis joue les interactions et mesure
leur couverture.

## Pros and Cons of the Options

### Signaler les défauts d'accessibilité sans bloquer, comme la Coop

Un signalement qui ne bloque pas s'accumule sans être lu. Bloquer oblige à
corriger le composant ou à justifier l'exception, au moment où le défaut est
introduit.

### Rendre la carte dans les stories des pages

La carte réelle charge ses tuiles depuis un service tiers : des captures
instables et une CI qui dépend du réseau.

## More Information

### Où trouver le détail

- [Commandes des stories](../../AGENTS.md)
- [Configuration de Storybook](../../.storybook/main.js)
- [Configuration des trois modes](../../vitest.stories.config.ts)
- [Contrôles d'accessibilité](../../.storybook/accessibilite.setup.ts), et ceux
  [communs aux tests de bout en bout](../../accessibilite)
- [Doublures qui affichent ce qu'elles reçoivent](../../src/libraries/temoin/temoin.ts)
- [Jobs de la CI](../../.github/workflows/ci.yml)

### Références

- [ADR-0005 : Objets humbles et tests sans mock](./0005-objets-humbles-et-tests-sans-mock.md)
- [ADR-0029 de la Coop : Stories exécutées et comparées dans la CI](https://github.com/inclusion-numerique/coop-mediation-numerique/blob/main/docs/decisions/0029-stories-executees-et-comparees-dans-la-ci.md)
- [Storybook, addon Vitest](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
- [Storybook, tests d'accessibilité](https://storybook.js.org/docs/writing-tests/accessibility-testing)
- [Vitest, captures d'écran](https://vitest.dev/guide/browser/visual-regression-testing)

### Historique

- 2026-12-14, Marc Gavanier : rédaction initiale de l'ADR.
- 2026-12-14, Marc Gavanier : la carte a ses propres stories, son style et ses
  lieux injectés.
- 2026-12-16, Marc Gavanier : révision, HTML des stories validé et bloquant.
- 2026-12-17, Marc Gavanier : révision, thème sombre, petits écrans, texte
  espacé, clavier et taille des cibles contrôlés.
- 2026-12-17, Marc Gavanier : révision, pages capturées aussi à 320 px et
  rapport toujours lié dans le résumé du run.
- 2026-12-17, Marc Gavanier : révision, balisage et contour de focus contrôlés,
  et toutes les pages du plan du site de bout en bout.
