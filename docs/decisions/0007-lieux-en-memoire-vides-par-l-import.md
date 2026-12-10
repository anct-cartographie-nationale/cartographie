---
status: "accepted"
date: 2026-04-24
decision-makers:
  - Marc Gavanier
---

# Les lieux sont gardés en mémoire jusqu'au prochain import

## Context and Problem Statement

Les lieux viennent de l'API du Dataspace. Chaque requête du site l'interrogeait,
et le décompte total que l'API calcule à chaque fois coûtait environ 2
secondes : les pages mettaient de 2 à 5 secondes à répondre.

Le jeu de données est petit, environ 15 000 lieux, et ne change qu'une fois par
jour, quand l'import se termine.

## Decision Drivers

- Répondre sans attendre l'API.
- Montrer les nouvelles données dès la fin de l'import.
- Ne jamais bloquer le serveur pendant une visite.

## Considered Options

- Tous les lieux en mémoire, jusqu'au signal de l'import (option retenue)
- Une requête à l'API pour chaque demande
- Tous les lieux en mémoire, pendant une durée fixe

## Decision Outcome

Option retenue : « Tous les lieux en mémoire, jusqu'au signal de l'import »,
parce qu'elle répond en moins d'une milliseconde et qu'elle suit le rythme réel
des données. Le filtrage, le tri, la pagination et les décomptes se font en
mémoire.

### Chauffé au démarrage

Les lieux se chargent avant que le conteneur n'accepte de requêtes. Les charger
à la première visite bloquait le serveur et faisait expirer les requêtes. Si ce
chargement échoue, le démarrage échoue aussi.

### Vidé par l'import

À la fin de l'import, la chaîne de données prévient le site, par une requête
authentifiée. Les lieux se rechargent pendant que les anciens restent servis,
puis les pages gardées en cache sont invalidées. Un échec de rechargement laisse
les anciens lieux en place et prévient l'appelant.

### Une seule copie par processus

Next.js découpe le serveur en plusieurs couches, qui chargent chacune leur
version d'un même module. La copie des lieux est donc partagée entre elles :
sans cela, un rechargement n'en atteignait qu'une, et des fiches restaient
périmées jusqu'au déploiement suivant.

### Consequences

- Good, because les réponses ne dépendent plus de la vitesse de l'API.
- Good, because une panne de l'API ne touche pas les lieux déjà chargés.
- Bad, because une panne de l'API empêche une nouvelle instance de démarrer.
- Bad, because un rechargement n'atteint qu'une instance du conteneur. Cible à
  atteindre, ticket à ouvrir.
- Bad, because les règles de filtrage de l'API sont réécrites dans le site.

## Pros and Cons of the Options

### Une requête à l'API pour chaque demande

C'était le fonctionnement d'origine. Les données étaient toujours fraîches, mais
chaque page payait le prix du décompte.

### Tous les lieux en mémoire, pendant une durée fixe

C'était la première version du cache, d'une durée de 6 heures. Elle rechargeait
des données qui n'avaient pas changé, et tardait à montrer celles qui venaient
de changer.

## More Information

### Où trouver le détail

- [Cache des lieux](../../src/libraries/lieux-cache)
- [Rechargement à la demande](../../src/app/api/cache/reset)

### Historique

- 2026-12-10, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
