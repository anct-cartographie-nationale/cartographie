import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { MAINTENANT } from './maintenant';

type Entree = {
  readonly id: string;
  readonly title: string;
  readonly name: string;
  readonly type: 'story' | 'docs';
  readonly tags?: readonly string[];
};

type Rapport = {
  readonly type: string;
  readonly status: string;
  readonly result?: { readonly violations?: readonly { readonly id: string; readonly help: string }[] };
};

type Resultat = { readonly status: string; readonly errors: readonly string[] };

declare global {
  var __resultatDeLaStory: Resultat | undefined;
}

export type StoryPubliee = { readonly titre: string; readonly id: string };

export const storiesPubliees = (index: string): readonly StoryPubliee[] =>
  Object.values((JSON.parse(readFileSync(index, 'utf8')) as { entries: Record<string, Entree> }).entries)
    .filter(({ type, tags }) => type === 'story' && tags?.includes('test'))
    .map(({ id, title, name }) => ({ titre: `${title} › ${name}`, id }));

const capturerLeResultat = () => {
  const erreurs: string[] = [];
  const serialiser = (erreur: Error) => erreur.stack ?? `${erreur.name}: ${erreur.message}`;
  let canal: { on: (evenement: string, ecouteur: (...valeurs: never[]) => void) => void } | undefined;

  Object.defineProperty(globalThis, '__STORYBOOK_ADDONS_CHANNEL__', {
    configurable: true,
    get: () => canal,
    set: (valeur: NonNullable<typeof canal>) => {
      canal = valeur;
      valeur.on('storyErrored', ({ title, description }: { title: string; description: string }) =>
        erreurs.push(`${title}\n${description}`)
      );
      valeur.on('storyThrewException', (erreur: Error) => erreurs.push(serialiser(erreur)));
      valeur.on('playFunctionThrewException', (erreur: Error) => erreurs.push(serialiser(erreur)));
      valeur.on('unhandledErrorsWhilePlaying', (nonRattrapees: Error[]) => erreurs.push(...nonRattrapees.map(serialiser)));
      valeur.on('storyMissing', (id: string) => {
        globalThis.__resultatDeLaStory = { status: 'missing', errors: [`Story « ${id} » introuvable`] };
      });
      valeur.on('storyFinished', ({ status, reporters }: { status: string; reporters: Rapport[] }) => {
        for (const rapport of reporters.filter(({ status: statut }) => statut === 'failed')) {
          erreurs.push(
            [
              `Rapport ${rapport.type} en échec`,
              ...(rapport.result?.violations ?? []).map(({ id, help }) => `- ${id} : ${help}`)
            ].join('\n')
          );
        }
        globalThis.__resultatDeLaStory = { status, errors: erreurs };
      });
    }
  });
};

export const afficherLaStory = async (page: Page, { titre, id }: StoryPubliee): Promise<readonly string[]> => {
  const journal: string[] = [];
  page.on('console', (message) => message.type() === 'error' && journal.push(message.text()));
  page.on('pageerror', (erreur) => journal.push(erreur.stack ?? erreur.message));
  await page.clock.setFixedTime(MAINTENANT);
  await page.addInitScript(capturerLeResultat);
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  const { status, errors } = await (await page.waitForFunction(() => globalThis.__resultatDeLaStory)).jsonValue();

  return status === 'success' && errors.length === 0
    ? []
    : [`La story « ${titre} » ne s’affiche pas (${status}) : /?path=/story/${id}`, ...errors, ...journal];
};
