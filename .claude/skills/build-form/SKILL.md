---
name: build-form
description: >-
  Écrire un formulaire avec @arckit/form (useAppForm, TanStack Form) : schéma Zod partagé, champs,
  soumission par server action injectée, jumeau du web component, stories d'interaction, et pièges
  connus. Modèles : le formulaire de contact et le signalement d'erreur sur un lieu.
---

# /build-form : formulaire avec @arckit/form (UI-3)

Argument : le **formulaire** à écrire ou à réécrire. Modèles dans le dépôt :
`src/features/contact/abilities/envoyer-un-message/ui/forms/ContactForm.tsx` (contact) et
`src/features/contact/abilities/signaler-une-erreur/ui/forms/LieuErrorReportForm.tsx` (signalement).
Pour un formulaire de filtres, qui écrit dans l'adresse de la page et non dans une action :
`src/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/`.

## Construire

- **Schéma** : un schéma Zod dans `action/<ability>.validation.ts`, avec ses messages en français ; les listes
  de choix et le type de la saisie dans `domain/`, et son `.spec.ts` (DM-4, TS-4). Le même schéma sert au formulaire, à l'action et au
  scénario.
- **Formulaire** : `useAppForm({ defaultValues, validators: { onSubmit: schema }, onSubmit: handleAction(action) })`
  et `<form onSubmit={handleSubmit(form)} noValidate>`, tous de `@arckit/form`. Valider à la soumission,
  pas à chaque frappe. Un message qui refuse un format donne un exemple de saisie (UI-9).
- **Champs** : `<form.AppField name='…'>{(field) => …}</form.AppField>` avec `field.Label` (prop
  `required` pour un champ obligatoire), `field.Input`, `field.Textarea`, `field.Select`,
  `field.Checkbox`, `field.CheckboxGroup`, `field.Combobox`, `field.Error`, et `isPending` pendant
  l'envoi.
- **Action** : `const [envoyer, isPending] = useServerAction(inject(KEY), { onSuccess, onError })`,
  avec `useServerAction` de `@/configuration/nextjs/client` et `inject` de `@/libraries/injection`.
  Succès par `toast.success` de `react-hot-toast`, échec par `toastError((code) => ECHECS[code])` de `@arckit/nextjs/client`, avec les
  phrases dans `ui/labels/<ability>-echecs.labels.ts` (UI-7).
- **Clé** : `action/<ability>.key.ts`, `keyFor<(input?: unknown) => Promise<ServerActionResult<…, Echec>>>(…)`
  de `piqure`, où `Echec` est la liste fermée des codes d'échec (ST-3, UI-7).
- **Server action** : `src/app/_actions/<feature>/<ability>.action.ts`, `'use server'`, `actionBuilder()`
  avec `withInput((raw) => validation.parse(raw))`, `withActionLogger('action:<feature>:<nom>')` et
  `withErrorReporter('<nomDeLAction>')` (AR-5), et `execute<void, Echec>`. L'envoi lui-même est un
  `.mutation.ts` dans `implementations/email/` (avec son
  courriel `.email.tsx` et sa story).
- **Fournir la clé** : dans `config.provider.tsx`, ou par `withClientBinder(KEY, action)` dans la page
  qui l'utilise (AR-6), et dans la story.
- **Web component** : il n'a pas de serveur. Le composant qui ouvre le formulaire a un jumeau
  `.wc.tsx` à côté de lui, qui propose une autre voie (lien `mailto:` dans les modèles) (ST-7, DV-8).
- **Mise en forme** des valeurs initiales ou des options : un presenter pur si elle porte une logique
  (UI-1).

## Tester

- **Scénario** : dans le `.ability.md` de l'ability, les règles du schéma (champ obligatoire, format
  refusé, champ facultatif), jouées par les steps avec `schema.safeParse` (TS-1).
- **Stories d'interaction** (TS-7) : l'action est un `actionTemoin` de `@/libraries/temoin`, fourni
  par `provide(KEY, temoin.action)` ; `Recus` affiche ce qu'elle a reçu. Une story par comportement :
  envoi complet (données reçues et confirmation), saisie incomplète (messages, rien d'envoyé), échec
  de l'envoi (message affiché), annulation (rien d'envoyé).

## Pièges connus

- Un formulaire dans une modale s'affiche hors du canvas de la story : le chercher avec `screen`, pas
  avec `canvas`.
- Un champ dont `@arckit/form` n'a pas de composant : **point d'arrêt humain**, avant d'écrire un
  adaptateur.

## Étapes

1. **Inventaire des champs** : chacun a-t-il son composant `field.*` ? Sinon, arrêt humain.
2. **Schéma** et son test, puis **scénario**.
3. **Formulaire**, clé, action, fournisseurs, jumeau du web component.
4. **Stories d'interaction.**
5. **Auto-revue** (`convention-reviewer`), puis `/gate`.
