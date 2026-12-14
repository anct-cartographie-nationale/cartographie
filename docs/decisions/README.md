# Décisions d'architecture

Ce dossier consigne les décisions d'architecture (ADR) du dépôt, au format
[MADR](https://adr.github.io/madr/).

## Rédiger un ADR

Copier [`adr-template.md`](./adr-template.md) en `NNNN-titre-en-kebab-case.md`,
avec le numéro suivant le dernier ADR sur quatre chiffres, puis remplacer chaque
consigne par le contenu. Les titres des sections et les valeurs de statut sont
ceux de MADR, en anglais, pour que l'outil de vérification les reconnaisse ; le
contenu est en français. Les sections marquées facultatives se suppriment quand
elles ne servent pas.

`pnpm lint:adr` vérifie le format avec
[mdbook-lint](https://github.com/joshrotenberg/mdbook-lint) et toutes ses règles
MADR : en-tête, statut, date, sections obligatoires, options envisagées,
numérotation, liens entre ADR et conséquences en « Good, because… » / « Bad,
because… » / « Neutral, because… ». Il signale aussi les liens et ancres
internes cassés, les blocs de code sans langage, les TODO et textes de
remplissage oubliés, les ADR trop courts et les titres au-delà du niveau 4. Il
vérifie ensuite le Markdown avec
[markdownlint](https://github.com/DavidAnson/markdownlint-cli2) et ses réglages
par défaut, dont les lignes de 80 caractères au plus. La CI le lance à chaque
PR.

## Règles de rédaction

- **Des décisions, pas du code** : l'ADR pose les décisions et leurs raisons, de
  façon générique. Aucun nom de fonction, de fichier ou de ligne de code, aucun
  chemin dans le texte : seuls les liens de « More Information » pointent vers
  le dépôt.
- **Rien d'inventé** : un ADR écrit après coup ne donne que les raisons et les
  options dont l'historique git, les PR ou le code gardent la trace. Quand une
  raison n'est pas retrouvable, l'ADR ne la suppose pas.
- **Pas de journal** : aucune mise à jour datée dans le corps. L'historique git
  porte le détail. L'en-tête porte la date de la décision, ou celle de sa
  dernière révision ; la liste d'historique ne garde que les rédactions et les
  révisions de l'ADR.
- **Renvois vers le passé seulement** : un ADR ne référence que des ADR de
  numéro inférieur, jamais un ADR postérieur. Il pose une situation à un instant
  donné ; c'est le nouvel ADR qui cite l'ancien qu'il complète ou remplace.
- **Vocabulaire** : « lieu » désigne un lieu d'inclusion numérique,
  « Dataspace » la plateforme de données de l'ANCT qui les publie.
- **Pas d'état transitoire** : ne pas décrire les étapes intermédiaires d'une
  migration. Une décision dont la cible n'est pas atteinte décrit l'état actuel
  puis s'écrit « Cible à atteindre, ticket à ouvrir ».
- **Pas de chiffres qui dérivent** : pas de compte de fichiers, de lignes ou
  d'occurrences, sauf les chiffres qui ont fondé la décision.
- **Rien qui aide une attaque** : le dépôt et sa documentation sont publics. Un
  ADR ne décrit ni faiblesse de sécurité, ni seuil de protection.
- **Pas de point médian** : reformuler en tournure neutre (« les personnes
  concernées »).
