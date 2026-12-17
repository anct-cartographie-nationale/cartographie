import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Reporter, TestCase, TestModule } from 'vitest/node';
import { capturesSignalees, type Signalement } from './captures-signalees';
import { estUnEcartVisuel } from './ecart-visuel';

type Erreur = { readonly message: string };

const erreursDe = (test: TestCase): readonly Erreur[] => test.result().errors ?? [];

const testsEnEchec = (module: TestModule): readonly TestCase[] => [...module.children.allTests('failed')];

const nomDe = (test: TestCase) => `${test.module.relativeModuleId} > ${test.fullName}`;

const signaleesDuModule =
  (signalement: Signalement) =>
  (module: TestModule): readonly string[] =>
    [...module.children.allTests()].flatMap((test) =>
      capturesSignalees(test.meta(), signalement).map((precision) => `${nomDe(test)}${precision}`)
    );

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
    writeFileSync(join(dossier, 'ecarts.md'), enListe(modules.flatMap(signaleesDuModule('ecarts'))));
    writeFileSync(join(dossier, 'sans-reference.md'), enListe(modules.flatMap(signaleesDuModule('sansReference'))));
    writeFileSync(join(dossier, 'pannes.txt'), pannes.join('\n'));
  }
});
