import { existsSync, globSync } from 'node:fs';

process.env.TZ = 'UTC';

const codePurTeste = globSync(['src/**/domain/**/*.ts', 'src/**/presenter/**/*.ts', 'src/libraries/**/*.ts'])
  .filter((fichier) => !fichier.endsWith('.spec.ts'))
  .filter((fichier) => existsSync(fichier.replace(/\.ts$/, '.spec.ts')))
  .sort();

const fichiersModifies = process.env.MUTATION_FICHIERS?.split('\n').filter(Boolean);

export default {
  plugins: ['@stryker-mutator/vitest-runner'],
  testRunner: 'vitest',
  mutate: fichiersModifies === undefined ? codePurTeste : codePurTeste.filter((fichier) => fichiersModifies.includes(fichier)),
  thresholds: { high: 90, low: 80, break: 88 }
};
