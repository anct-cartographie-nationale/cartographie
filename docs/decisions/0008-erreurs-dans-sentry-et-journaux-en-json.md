---
status: "accepted"
date: 2026-06-16
decision-makers:
  - Marc Gavanier
---

# Les erreurs vont dans Sentry, les journaux viennent de nginx et de pino

## Context and Problem Statement

Une erreur en production passait inaperçue, et rien ne permettait de mesurer le
trafic ou la lenteur des pages. Il fallait deux choses différentes : être averti
d'une erreur avec de quoi la comprendre, et pouvoir interroger ce qui s'est
passé.

nginx reçoit déjà toutes les requêtes
([ADR-0006](./0006-nginx-crowdsec-et-filtrage-par-pays.md)).

## Considered Options

- Les erreurs dans Sentry, les requêtes journalisées par nginx, le reste par
  pino (option retenue)
- Un journal de requêtes écrit par chaque route de l'application

## Decision Outcome

Option retenue : « Les erreurs dans Sentry, les requêtes journalisées par nginx,
le reste par pino ». Chaque signal a une seule source.

### Les erreurs dans Sentry

Les erreurs du serveur et du navigateur partent vers une instance de Sentry
hébergée par l'ANCT. Le code ne connaît qu'un rapporteur d'erreurs neutre : le
fournisseur se règle dans la configuration. Sans configuration, en local ou dans
la CI, rien n'est envoyé.

Les adresses électroniques sont caviardées avant l'envoi, et ni les cookies, ni
l'adresse IP ne partent.

### Les requêtes journalisées par nginx

nginx voit toutes les requêtes, y compris celles qui n'atteignent pas
l'application. Il les journalise en JSON, et l'hébergeur les collecte.
L'application ne les journalise pas une seconde fois.

### Le reste par pino

L'application ne journalise que ce que nginx ne peut pas voir : l'issue d'un
envoi de formulaire, dont la réponse est la même en cas d'échec, ou le
rechargement des lieux.

### Un identifiant commun

nginx donne à chaque requête un identifiant, qu'il transmet à l'application. Il
figure dans le journal et dans l'erreur : on passe de l'un à l'autre.

### Consequences

- Good, because une erreur arrive avec son contexte, et se relie à sa requête.
- Good, because aucun agent n'est à installer pour collecter les journaux.
- Bad, because un bloqueur de publicité peut empêcher l'envoi d'une erreur du
  navigateur.
- Bad, because les erreurs du web component sont invisibles : il n'embarque pas
  Sentry, pour rester léger.
- Neutral, because il n'y a ni traçage distribué, ni enregistrement de session.

## Pros and Cons of the Options

### Un journal de requêtes écrit par chaque route de l'application

Il a été essayé, puis retiré le même jour : il répétait le journal de nginx sans
rien lui ajouter.

## More Information

### Où trouver le détail

- [Observabilité](../observabilité.md)
- [Configuration de la télémétrie](../../src/configuration/telemetry)

### Références

- [ADR-0006 : nginx, CrowdSec et un filtrage par pays devant Node](./0006-nginx-crowdsec-et-filtrage-par-pays.md)
- [Sentry pour Next.js](https://docs.sentry.io/platforms/javascript/guides/nextjs/)
- [pino](https://getpino.io/)

### Historique

- 2026-12-10, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
