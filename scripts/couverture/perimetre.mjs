import { matchesGlob } from 'node:path';

const FICHIERS_COUVERTS = ['src/**/*.{ts,tsx}'];

const FICHIERS_EXCLUS = [
  'src/**/*.spec.{ts,tsx}',
  'src/**/*.steps.ts',
  'src/**/*.cucumber.ts',
  'src/**/*.e2e.ts',
  'src/**/*.email.tsx',
  'src/**/*.stories.tsx',
  'src/**/*.exemples.ts',
  'src/**/*.d.ts',
  'src/libraries/temoin/**'
];

export const SEUILS = { lines: 81, statements: 74, functions: 55, branches: 66 };

export const estDansLePerimetre = (chemin) =>
  FICHIERS_COUVERTS.some((motif) => matchesGlob(chemin, motif)) && !FICHIERS_EXCLUS.some((motif) => matchesGlob(chemin, motif));
