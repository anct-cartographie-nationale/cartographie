# Observabilité : erreurs (Sentry) et logs JSON (nginx + pino)

Ce document décrit l'observabilité de la Cartographie : la capture d'erreurs (Sentry), les logs JSON (nginx en couche edge, pino pour les événements applicatifs) collectés par Grafana, ce qui est capté, comment c'est câblé, et la configuration nécessaire en production.

## Table des matières

- [Vue d'ensemble](#vue-densemble)
- [Couverture](#couverture)
- [Configuration requise](#configuration-requise)
- [⚠️ Ne pas lancer le wizard Sentry](#️-ne-pas-lancer-le-wizard-sentry)
- [Vérification locale (Bugsink)](#vérification-locale-bugsink)
- [Rapports de la Content-Security-Policy](#rapports-de-la-content-security-policy)
- [Mesure d'audience (Matomo)](#mesure-daudience-matomo)
- [Logs structurés serveur](#logs-structurés-serveur)
- [Limitations assumées](#limitations-assumées)

---

## Vue d'ensemble

Le reporting passe par `@sentry/nextjs`, abstrait derrière `@arckit/telemetry` (reporter vendor-agnostic). Tout le câblage applicatif est dans `src/configuration/telemetry/error-reporter/` :

| Fichier             | Rôle                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------- |
| `report-error.ts`   | `errorReporter = createSentryReporter()` (isomorphe, client + serveur)                              |
| `sentry-options.ts` | base partagée de `Sentry.init` : `tracesSampleRate`, `dataCollection`, `environment`, `beforeSend`  |
| `client.ts`         | `register()` navigateur + `ignoreErrors` / `denyUrls` (bruit)                                       |
| `server.ts`         | `register()` serveur + `onRequestError`, `withErrorReporter` (actions), `withErrorHandler` (routes) |
| `scrub-event.ts`    | fonction pure : retire emails, adresse IP et en-têtes non admis avant envoi (PII)                   |
| `index.ts`          | ré-export de `errorReporter` (consommé par les error boundaries)                                    |

`Sentry.init` est **gardé par `NEXT_PUBLIC_SENTRY_DSN`** : sans DSN, l'init est court-circuitée et aucun event n'est émis (no-op propre en local/CI).

L'enregistrement se fait via les points d'entrée Next.js :

- `src/instrumentation.ts` → `register()` serveur + export `onRequestError`
- `src/instrumentation-client.ts` → `register()` navigateur

## Couverture

| Surface                                                       | Mécanisme                                                             |
| ------------------------------------------------------------- | --------------------------------------------------------------------- |
| Serveur non rattrapé (RSC, route handlers, actions qui throw) | `onRequestError`                                                      |
| Routes d'export CSV (corps du handler converti en Response)   | `withErrorHandler` (`createWithErrorHandler`)                         |
| Action serveur contact (avalée par `actionBuilder`)           | `withErrorReporter`                                                   |
| Rendu client (React)                                          | `error.tsx` + `global-error.tsx`                                      |
| Client non rattrapé (`onerror` / `unhandledrejection`)        | handlers globaux Sentry (auto)                                        |
| Zones de la carte (refus, réseau, délai, réponse illisible)   | `signalerZonesIndisponibles`, un événement par vue                    |
| Source de recherche indisponible (sans le texte cherché)      | `signalerUneRechercheIndisponible`, un par source toutes les 10 min   |
| Formulaire dont l'envoi n'atteint pas le serveur              | `useServerAction` → `actionSansRejet`                                 |
| Tuiles de fragilité numérique en échec                        | route `api/fragilite-numerique`, un par motif toutes les 10 min       |
| Rafraîchissement cache en arrière-plan (`/api/cache/reset`)   | `captureException` et log pino, réponse 503                           |
| Chargement du cache au démarrage (warm-up ANCT)               | `instrumentation.ts` try/catch → `captureException` (`startup.phase`) |

Avant l'envoi, `dataCollection` et `scrubEvent` retirent les cookies, les corps de requête, les variables locales, l'adresse IP et les emails des messages. Des en-têtes, seuls passent ceux d'`ENTETES_ADMIS` (`scrub-event.ts`) : une liste d'en-têtes refusés laisserait passer ceux que l'hébergeur ajoute, comme `X-Envoy-External-Address`, qui porte l'adresse IP. L'adresse de la page part entière, avec ses filtres et la recherche géographique. Le texte tapé dans la recherche est remplacé par `[saisie]` dans les requêtes qui précèdent l'erreur.

Les rapports de la CSP partent du navigateur sans passer par ce code : seul le réglage du projet Sentry **Security & Privacy → Prevent Storing of IP Addresses** y retire l'adresse IP.

## Configuration requise

Sans ces valeurs, **Sentry reste sur l'écran « Get Started » (zéro event)**. Aucune ligne de code à écrire — uniquement de la configuration.

### 1. Récupérer le DSN

Sentry → projet `cartographie` → **Settings → Client Keys (DSN)** (chemin direct : `/settings/sentry/projects/cartographie/keys/`). Le DSN a la forme `https://<clé-publique>@<hôte>/<id-projet>` — sur l'instance interne, par ex. `https://…@sentry.incubateur.anct.gouv.fr/45`.

### 2. GitHub → Settings → Secrets and variables → Actions

| Nom                              | Type       | Valeur                                                                         |
| -------------------------------- | ---------- | ------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SENTRY_DSN`         | Variable   | le DSN (public, exposé côté client)                                            |
| `NEXT_PUBLIC_SENTRY_ENVIRONMENT` | Variable   | `production` (ou `preprod`)                                                    |
| `SENTRY_ORG`                     | Variable   | `sentry`                                                                       |
| `SENTRY_PROJECT`                 | Variable   | `cartographie`                                                                 |
| `SENTRY_URL`                     | Variable   | URL de l'instance auto-hébergée (ex. `https://sentry.incubateur.anct.gouv.fr`) |
| `SENTRY_AUTH_TOKEN`              | **Secret** | token Sentry, scopes `project:releases` + lecture org → source maps + releases |

Ces valeurs sont injectées au build par `.github/workflows/build.reusable.yml` (étape `Create env file` pour les `NEXT_PUBLIC_*`, env de l'étape `Build` pour les creds Sentry). Les `NEXT_PUBLIC_*` sont **inlinés au build** : ils doivent donc être présents au moment du `pnpm build`, pas seulement au runtime.

**Les previews n'envoient rien à Sentry.** Seule la production reçoit le DSN, au build comme dans le conteneur (`infrastructure/container.tf`), et seule sa construction envoie les source maps. Les erreurs d'une preview restent dans ses journaux.

> **Instance auto-hébergée.** Le projet utilise un Sentry auto-hébergé, pas `sentry.io`. Le **DSN** encode déjà l'hôte → les events runtime partent au bon endroit automatiquement. En revanche l'**upload des source maps au build** (`withSentryConfig` / sentry-cli) vise `sentry.io` par défaut : `SENTRY_URL` est donc **obligatoire** pour qu'il pointe vers l'instance interne, sinon l'étape d'upload échoue.

Au déploiement de la production, `.github/scripts/verifier-source-maps.sh` lit le journal de construction. Il échoue si Sentry n'a pas traité la construction, faute de jeton, ou si des source maps n'ont pas été produites, et avertit seulement si leur envoi a échoué : une panne de Sentry ne doit pas empêcher un déploiement. Elles sont supprimées après l'envoi et ne sont jamais publiques.

### 3. Variables d'environnement (référence)

Voir `.env.example`. Côté Sentry :

- `NEXT_PUBLIC_SENTRY_DSN` — active la capture (client + serveur)
- `NEXT_PUBLIC_SENTRY_ENVIRONMENT` — tag `environment` (triage prod/preprod)
- `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` — upload des source maps + création de release (build uniquement)

## ⚠️ Ne pas lancer le wizard Sentry

`npx @sentry/wizard@latest -i nextjs` est conçu pour un projet **sans** SDK. Le nôtre est déjà intégré, et plus proprement (instrumentation custom, init gardé par DSN, reporter abstrait). Lancer le wizard créerait des fichiers concurrents (`sentry.client.config.ts`, etc.) et casserait cette architecture. **Il ne manque que les valeurs de configuration ci-dessus.**

## Vérification locale (Bugsink)

`docker-compose.yml` fournit un service [Bugsink](https://www.bugsink.com/) (compatible protocole Sentry, conteneur unique, SQLite, éphémère) pour vérifier la capture de bout en bout sans toucher au projet Sentry de prod. Pointer `NEXT_PUBLIC_SENTRY_DSN` du `.env` local vers le DSN Bugsink, puis déclencher une erreur.

## Rapports de la Content-Security-Policy

Les pages portent une politique de sécurité **bloquante** (`Content-Security-Policy`) : le navigateur refuse toute source qu'elle n'autorise pas, et signale le refus à Sentry. Elle est construite dans `src/configuration/nextjs/content-security-policy.ts`, à partir des variables `NEXT_ASSET_PREFIX`, `NEXT_PUBLIC_MATOMO_URL` et `NEXT_PUBLIC_SENTRY_DSN`. Sans DSN, aucun rapport ne part.

- Un service ajouté au site (tuiles, mesure d'audience, recherche) s'ajoute à cette politique.
- Les tests de bout en bout échouent si une page enfreint la politique. Elle n'est posée qu'en production : en local, où ils lancent le serveur de développement, ce contrôle ne voit rien ; la CI le fait.
- Une extension du navigateur peut provoquer un rapport : regarder l'origine bloquée avant de l'autoriser. Les extensions ne sont pas le site : leurs rapports s'archivent.
- Un worker ne signale pas ses violations à la page : après un changement de la politique, vérifier que la carte s'affiche.
- La traduction intégrée de Chrome perd le logo et les styles de son bandeau, qui viennent de Google : la traduction elle-même fonctionne, et ces sources restent refusées.

## Mesure d'audience (Matomo)

Le site et le web component envoient une page vue à Matomo quand la page est affichée, avec son titre, son adresse et la page précédente. Les règles sont dans `src/configuration/telemetry/event-tracker/pages-vues.stream.ts`.

| Changement d'adresse                                     | Page vue |
| -------------------------------------------------------- | -------- |
| Navigation, recherche d'adresse, géolocalisation         | oui      |
| Filtre ou page suivante d'une liste                      | oui      |
| Liste qui suit le centre de la carte (`/autour?lat&lng`) | non      |

Un filtre compte comme une page, car son adresse est la seule trace de son usage dans Matomo : aucun événement ne le signale. Pendant une navigation, Next.js change l'adresse avant le titre, et le titre d'une page gardée en mémoire peut passer en premier un court instant : la page vue attend un titre absent de la page comptée avant elle. Un titre qui ne change pas, d'une page de liste à la suivante ou dans le web component, compte au bout d'une demi-seconde. Une page quittée avant d'avoir son titre n'est pas comptée, et une page sans titre l'est au bout de trois secondes.

## Logs structurés serveur

En complément de Sentry (erreurs), les logs reposent sur **deux couches distinctes**, toutes deux en **JSON sur stdout** → collectées automatiquement par Scaleway Cockpit (Loki), requêtables dans le Grafana intégré avec `| json`, 7 jours de rétention, sans agent :

| Couche          | Source                            | Couvre                                                                                                                                  | Pour                                                                          |
| --------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Edge**        | nginx (`access_log` JSON)         | **toutes** les requêtes (pages, statiques, 403, API) : `status`/`method`/`path`/`request_time`/`upstream_time`/`country`/`cache_status` | **source unique des logs de requêtes** : trafic, erreurs, latence, géo, cache |
| **Application** | pino (`@arckit/telemetry/logger`) | événements applicatifs **invisibles côté edge** (ex. résultat d'une server action)                                                      | alerting métier                                                               |

> **Pas de log de requête au niveau applicatif.** nginx logge déjà chaque requête (statut, durée _app_ via `upstream_time`, etc.) ; le dupliquer côté app (un `withLogger` par route) n'apporterait rien tant qu'on n'a ni tracing ni identité → c'est **nginx la source des logs de requêtes**. Le `logger` pino est réservé aux signaux que l'edge ne voit pas. Sentry reste la source des **erreurs** (stack/contexte).

**Corrélation logs ↔ Sentry.** nginx génère un `request_id` (`$request_id`), l'inclut dans son log JSON **et** le transmet à l'app (header `X-Request-Id`) ; `onRequestError` (`server.ts`) le pose comme **tag Sentry**. → d'un `500` repéré dans les logs nginx, on retrouve l'event Sentry via `request_id` (et inversement) : `{<selecteur>} | json | request_id = "<id>"`.

### Couche edge — nginx

`infrastructure/nginx/nginx.conf` : `log_format main escape=json` → `access_log /dev/stdout main if=$loggable`. Le `map $loggable` exclut `/api/health` du stdout (sondé en continu = bruit). ⚠️ Le second `access_log … combined` (fichier) alimente **CrowdSec** — ne pas le modifier.

### Couche application — pino

Câblage dans `src/configuration/telemetry/logger/server.ts` (**server-only**, runtime Node) :

| Export             | Rôle                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| `logger`           | `createPinoLogger({ getScope, getIdentity, getTrace })` — logs applicatifs ad-hoc (JSON stdout) |
| `withActionLogger` | `withLogger(logger)` (pilier action) — middleware de **server action**                          |

Les trois **server actions** (message, signalement d'une erreur, demande d'intégration) sont instrumentées : une server action Next renvoie **HTTP 200 quel que soit le résultat métier**, donc nginx ne voit pas si l'envoi a réussi ou échoué — ce log capte le signal (les échecs vont aussi à Sentry) :

```ts
.use(withActionLogger('action:contact:send'))
```

`event` = `action:contact:send:success` / `:failure` (+ `error.type`). Émission **différée** via `after()`. Le `logger` reste disponible pour de futurs événements applicatifs (signaux métier, dégradations) que l'edge ne capte pas.

**Requêtes LogQL utiles** (Grafana → Explore). Remplace `<selecteur>` par le label réel du conteneur dans Cockpit (à confirmer dans Grafana → Explore : souvent `resource_name` / `container_name`, **pas** `service`) :

```logql
# Edge (nginx) — toutes les requêtes
{<selecteur>} | json | status >= 500                       # taux d'erreur global
{<selecteur>} | json | path =~ "/api/.*" | upstream_time > 1.0   # handlers /api lents (temps app, secondes)
sum by (status) (count_over_time({<selecteur>} | json [5m]))

# Application (pino)
{<selecteur>} | json | event = "action:contact:send:failure"   # échecs d'envoi du formulaire contact
```

## Limitations assumées

Arbitrages conscients, à lever si le besoin apparaît :

- **Pas de tunnel Sentry** (`tunnelRoute`) → les events sont envoyés **directement** au host du DSN. Le tunnel (proxy via `/monitoring` pour contourner les bloqueurs) est **incompatible avec notre déploiement `output: 'standalone'`** : la route auto-générée n'est pas tracée dans le bundle standalone, donc `/monitoring` renvoyait le HTML de l'app et les events étaient perdus. Comme l'instance est sur un domaine gouv custom (absent des listes Pi-hole/uBlock, qui ciblent `sentry.io`), l'envoi direct est fiable. Ne pas réintroduire `tunnelRoute` sans vérifier que la route est servie en prod.
- **Pas de tracing distribué** (`tracesSampleRate: 0`) → les erreurs n'ont pas de trace liée. Quand `SENTRY_AUTH_TOKEN` est défini, `next.config.ts` applique `bundleSizeOptimizations.excludeTracing` : le tracing n'est plus instancié dans le navigateur, mais Turbopack garde son module dans les bundles. Le reporter supporte déjà `getTrace` ; il suffirait de retirer cette option, d'un petit taux et de câbler le getter pour la corrélation erreur↔trace à travers l'API ANCT.
- **Web-component sans reporting** — le build embarquable utilise `createNoopReporter()` pour garder Sentry hors du bundle. Les erreurs dans `<cartographie-inclusion-numerique>` sont invisibles. Option si besoin : beacon léger vers un endpoint de report.
- **Pas de Session Replay** — choix de simplicité / vie privée pour une carte publique.
