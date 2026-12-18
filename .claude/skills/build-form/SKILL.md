---
name: build-form
description: >-
  Write a form with @arckit/form (useAppForm, TanStack Form): shared Zod schema, fields,
  submission through an injected server action, web component twin, interaction stories, and known
  pitfalls. Models: the contact form and the error report on a lieu.
---

# /build-form: a form with @arckit/form (UI-3)

Argument: the **form** to write or rewrite. Models in the repository:
`src/features/contact/abilities/envoyer-un-message/ui/forms/ContactForm.tsx` (contact) and
`src/features/contact/abilities/signaler-une-erreur/ui/forms/LieuErrorReportForm.tsx` (error report).
For a filter form, which writes into the page address and not into an action:
`src/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/`.

## Build

- **Schema**: a Zod schema in `action/<ability>.validation.ts`, with its messages in French; the lists
  of choices and the type of the input in `domain/`, with its `.spec.ts` (DM-4, TS-4). The same schema serves the form, the action and the
  scenario.
- **Form**: `useAppForm({ defaultValues, validators: { onSubmit: schema }, onSubmit: handleAction(action) })`
  and `<form onSubmit={handleSubmit(form)} noValidate>`, all from `@arckit/form`. Validate on submit,
  not on every keystroke. A message that rejects a format gives an input example (UI-9).
- **Fields**: `<form.AppField name='…'>{(field) => …}</form.AppField>` with `field.Label` (prop
  `required` for a required field), `field.Input`, `field.Textarea`, `field.Select`,
  `field.Checkbox`, `field.CheckboxGroup`, `field.Combobox`, `field.Error`, and `isPending` while
  sending.
- **Action**: `const [envoyer, isPending] = useServerAction(inject(KEY), { onSuccess, onError })`,
  with `useServerAction` from `@/configuration/nextjs/client` and `inject` from `@/libraries/injection`.
  Success through `toast.success` from `react-hot-toast`, failure through `toastError((code) => ECHECS[code])` from `@arckit/nextjs/client`, with the
  sentences in `ui/labels/<ability>-echecs.labels.ts` (UI-7).
- **Key**: `action/<ability>.key.ts`, `keyFor<(input?: unknown) => Promise<ServerActionResult<…, Echec>>>(…)`
  from `piqure`, where `Echec` is the closed list of failure codes (ST-3, UI-7).
- **Server action**: `src/app/_actions/<feature>/<ability>.action.ts`, `'use server'`, `actionBuilder()`
  with `withInput((raw) => validation.parse(raw))`, `withActionLogger('action:<feature>:<nom>')` and
  `withErrorReporter('<nomDeLAction>')` (AR-5), and `execute<void, Echec>`. The sending itself is a
  `.mutation.ts` in `implementations/email/` (with its
  `.email.tsx` email and its story).
- **Provide the key**: in `config.provider.tsx`, or through `withClientBinder(KEY, action)` in the page
  that uses it (AR-6), and in the story.
- **Web component**: it has no server. The component that opens the form has a `.wc.tsx` twin next to
  it, which offers another route (a `mailto:` link in the models) (ST-7, DV-8).
- **Formatting** of the initial values or of the options: a pure presenter if it carries logic
  (UI-1).

## Test

- **Scenario**: in the ability's `.ability.md`, the schema's rules (required field, rejected format,
  optional field), played by the steps with `schema.safeParse` (TS-1).
- **Interaction stories** (TS-7): the action is an `actionTemoin` from `@/libraries/temoin`, provided
  through `provide(KEY, temoin.action)`; `Recus` displays what it received. One story per behaviour:
  complete submission (data received and confirmation), incomplete input (messages, nothing sent),
  sending failure (message displayed), cancellation (nothing sent).

## Known pitfalls

- A form in a modal is rendered outside the story's canvas: look for it with `screen`, not
  with `canvas`.
- A field for which `@arckit/form` has no component: **human checkpoint**, before writing an
  adapter.

## Steps

1. **Inventory of the fields**: does each one have its `field.*` component? If not, human checkpoint.
2. **Schema** and its test, then **scenario**.
3. **Form**, key, action, providers, web component twin.
4. **Interaction stories.**
5. **Self-review** (`convention-reviewer`), then `/gate`.
