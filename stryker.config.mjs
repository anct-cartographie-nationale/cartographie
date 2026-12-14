import { existsSync, globSync } from 'node:fs';

process.env.TZ = 'UTC';

const codePurTeste = globSync(['src/**/domain/**/*.ts', 'src/**/presenter/**/*.ts', 'src/libraries/**/*.ts'])
  .filter((fichier) => !fichier.endsWith('.spec.ts'))
  .filter((fichier) => existsSync(fichier.replace(/\.ts$/, '.spec.ts')))
  .sort();

export default {
  plugins: ['@stryker-mutator/vitest-runner'],
  testRunner: 'vitest',
  mutate: codePurTeste,
  incremental: true,
  thresholds: { high: 90, low: 80, break: 88 }
};
