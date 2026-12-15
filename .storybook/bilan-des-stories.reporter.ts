import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Reporter, TestCase, TestModule } from 'vitest/node';
import { SANS_REFERENCE } from './sans-reference';

type Erreur = { readonly message: string };

const estUnEcartVisuel = ({ message }: Erreur) => message.includes('toMatchScreenshot');

const erreursDe = (test: TestCase): readonly Erreur[] => test.result().errors ?? [];

const testsEnEchec = (module: TestModule): readonly TestCase[] => [...module.children.allTests('failed')];

const nomDe = (test: TestCase) => `${test.module.relativeModuleId} > ${test.fullName}`;

const ecartsDuModule = (module: TestModule): readonly string[] =>
  testsEnEchec(module)
    .filter((test) => erreursDe(test).some(estUnEcartVisuel))
    .map(nomDe);

const sansReferenceDuModule = (module: TestModule): readonly string[] =>
  [...module.children.allTests()].filter((test) => SANS_REFERENCE in test.meta()).map(nomDe);

const enListe = (noms: readonly string[]): string => noms.map((nom) => `- ${nom}\n`).join('');

const pannesDuModule = (module: TestModule): readonly string[] => [
  ...module.errors().map(({ message }) => `${module.relativeModuleId} : ${message}`),
  ...testsEnEchec(module).flatMap((test) =>
    erreursDe(test)
      .filter((erreur) => !estUnEcartVisuel(erreur))
      .map(({ message }) => `${nomDe(test)} : ${message}`)
  )
];

export const bilanDesStories = (dossier: string): Reporter => ({
  onTestRunEnd: (modules, erreursNonRattrapees) => {
    const pannes = [...modules.flatMap(pannesDuModule), ...erreursNonRattrapees.map(({ message }) => message)];

    mkdirSync(dossier, { recursive: true });
    writeFileSync(join(dossier, 'ecarts.md'), enListe(modules.flatMap(ecartsDuModule)));
    writeFileSync(join(dossier, 'sans-reference.md'), enListe(modules.flatMap(sansReferenceDuModule)));
    writeFileSync(join(dossier, 'pannes.txt'), pannes.join('\n'));
  }
});
