import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Reporter } from 'vitest/node';

type Message = {
  readonly type: string;
  readonly url: string;
  readonly message: string;
  readonly extract?: string;
};

type Ecart = { readonly dependance: string; readonly motif: RegExp; readonly balisage: RegExp };

const VALIDATEUR = fileURLToPath(import.meta.resolve('vnu-jar/build/dist/vnu.jar'));

const ESPACES = /\s+/g;

const ECARTS_DES_DEPENDANCES: readonly Ecart[] = [
  {
    dependance: 'downshift',
    motif: /^Bad value “” for attribute “aria-activedescendant”/,
    balisage: /aria-autocomplete="list"/
  },
  {
    dependance: 'react-map-gl',
    motif: /^Attribute “mapboxgl-children” not allowed on element “div”/,
    balisage: /<div mapboxgl-children=""/
  }
];

const vientDUneDependance = ({ message, extract = '' }: Message) =>
  ECARTS_DES_DEPENDANCES.some(({ motif, balisage }) => motif.test(message) && balisage.test(extract));

const javaEstInstalle = () => spawnSync('java', ['-version'], { stdio: 'ignore' }).status === 0;

const messagesDuValidateur = (dossier: string): readonly Message[] =>
  JSON.parse(
    spawnSync('java', ['-jar', VALIDATEUR, '--format', 'json', '--exit-zero-always', dossier], {
      encoding: 'utf8',
      maxBuffer: Number.POSITIVE_INFINITY
    }).stderr
  ).messages;

const enLigne = ({ url, message, extract }: Message) =>
  `${basename(decodeURI(url), '.html')} : ${message} ${extract?.replaceAll(ESPACES, ' ') ?? ''}`;

const defautsDuHtml = (dossier: string): readonly string[] =>
  messagesDuValidateur(dossier)
    .filter(({ type }) => type === 'error')
    .filter((message) => !vientDUneDependance(message))
    .map(enLigne);

type ValiditeDuHtml = { readonly bilan: string; readonly javaObligatoire: boolean };

export const validiteDuHtml = ({ bilan, javaObligatoire }: ValiditeDuHtml): Reporter => {
  const dossier = join(bilan, 'html');

  return {
    onInit: () => {
      rmSync(dossier, { recursive: true, force: true });
      mkdirSync(dossier, { recursive: true });
    },
    onTestRunEnd: () => {
      if (!existsSync(dossier)) {
        return;
      }
      if (!(javaObligatoire || javaEstInstalle())) {
        process.stdout.write('\nHTML non validé : java est introuvable\n');
        return;
      }

      const defauts = defautsDuHtml(dossier);
      writeFileSync(join(bilan, 'html.txt'), defauts.join('\n'));
      if (defauts.length === 0) {
        return;
      }

      process.stdout.write(`\n${defauts.length} erreurs HTML\n${defauts.join('\n')}\n`);
      process.exitCode = 1;
    }
  };
};
