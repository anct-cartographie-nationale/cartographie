---
status: "accepted"
date: 2026-12-16
decision-makers:
  - Marc Gavanier
---

# nginx, CrowdSec et un filtrage par pays devant Node

## Context and Problem Statement

Le site est public et reçoit beaucoup de trafic automatique, qui sature le
serveur Node au détriment des visites. Il fallait un étage devant lui pour
écarter ce trafic et soulager le rendu des pages.

Le site tourne dans un conteneur serverless chez Scaleway. Un équilibreur de
charge, un réseau privé et le service de cache de l'hébergeur avaient été
déclarés, mais ce service n'accepte pas ce type de conteneur : ils n'ont jamais
servi.

## Considered Options

- nginx et CrowdSec dans le conteneur (option retenue)
- L'équilibreur de charge et le cache de l'hébergeur

## Decision Outcome

Option retenue : « nginx et CrowdSec dans le conteneur », parce que l'hébergeur
n'offre pas cet étage devant un conteneur serverless. nginx reçoit toutes les
requêtes et ne transmet à Node que celles qu'il faut traiter.

### Un filtrage par pays

Le site ne répond qu'à la France, outre-mer compris, aux pays limitrophes, et
aux pays dont le service a besoin. Le but est de réduire la charge. Le pays
vient d'une base de géolocalisation libre, embarquée dans l'image : aucune
requête ne sort du conteneur. Une page explique le refus.

### Une détection des attaques

CrowdSec lit le journal d'accès, reconnaît les comportements malveillants et
bannit leur origine. Il décide sans appeler de service extérieur.

### Une limitation de débit

Le nombre de requêtes est limité, et les robots connus le sont davantage.

### Un cache de pages

Les pages rendues et les réponses des API sont gardées quelques minutes. La
copie gardée sert aussi quand Node ne répond pas. La durée est courte pour que
de nouvelles données apparaissent vite.

### Des en-têtes de sécurité

Toutes les réponses, refus compris, imposent HTTPS au navigateur, lui
interdisent de deviner le type d'un contenu, limitent l'adresse transmise aux
autres sites et coupent l'accès aux capteurs inutiles. La géolocalisation reste
permise au site, qui s'en sert. Aucun en-tête n'interdit l'affichage dans une
iframe : d'autres sites intègrent la carte de cette façon.

Une politique limite aussi les sources des pages à celles que le site emploie.
Elle est en mode rapport : elle signale sans bloquer, le temps de vérifier
qu'elle n'oublie rien. La rendre bloquante : cible à atteindre, ticket à ouvrir.
Elle admet les scripts écrits dans la page, parce que les
pages gardées en cache ne peuvent pas porter un jeton propre à chaque requête.
L'application la pose, car ses sources dépendent de sa configuration.

### Consequences

- Good, because le trafic indésirable n'atteint pas Node.
- Good, because une page très demandée n'est rendue que de temps en temps, et
  reste servie pendant une panne courte.
- Good, because tout vit dans une image, la même en test et en production.
- Bad, because une personne qui se trouve dans un pays écarté ne peut pas
  consulter le site.
- Bad, because l'image porte plusieurs processus, et dépend de paquets dont les
  versions doivent rester compatibles.
- Bad, because chaque instance du conteneur a son propre cache de pages.

### Confirmation

Des tests construisent l'image et vérifient son comportement de l'extérieur. La
CI les lance à chaque PR.

## Pros and Cons of the Options

### L'équilibreur de charge et le cache de l'hébergeur

Il aurait évité d'exploiter nginx, mais son cache ne sait pas se placer devant
un conteneur serverless. Les ressources déclarées ont été retirées.

## More Information

### Où trouver le détail

- [Configuration et tests de nginx](../../infrastructure/nginx)
- [Image du conteneur](../../Dockerfile)

### Références

- [CrowdSec](https://docs.crowdsec.net/)
- [DB-IP Lite](https://db-ip.com/db/lite.php), sous licence CC BY 4.0

### Historique

- 2026-12-10, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
- 2026-12-16, Marc Gavanier : révision, en-têtes de sécurité et politique
  des sources en mode rapport.
