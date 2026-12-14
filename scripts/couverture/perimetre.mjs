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

export const SEUILS = { lines: 51, statements: 52, functions: 43, branches: 48 };

export const estDansLePerimetre = (chemin) =>
  FICHIERS_COUVERTS.some((motif) => matchesGlob(chemin, motif)) && !FICHIERS_EXCLUS.some((motif) => matchesGlob(chemin, motif));
