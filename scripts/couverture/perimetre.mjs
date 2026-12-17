import { matchesGlob } from 'node:path';

const FICHIERS_COUVERTS = ['src/**/*.{ts,tsx}'];

const FICHIERS_EXCLUS = [
  'src/**/*.spec.{ts,tsx}',
  'src/**/*.steps.ts',
  'src/**/*.cucumber.ts',
  'src/**/*.e2e.ts',
  'src/**/*.email.tsx',
  'src/**/*.email-fragment.tsx',
  'src/**/*.stories.tsx',
  'src/**/*.exemples.ts',
  'src/**/*.d.ts',
  'src/generated/**',
  'src/libraries/temoin/**',
  'src/libraries/react-email/ApercuDuCourriel.tsx'
];

export const SEUILS = { lines: 90, statements: 85, functions: 71, branches: 77 };

export const estDansLePerimetre = (chemin) =>
  FICHIERS_COUVERTS.some((motif) => matchesGlob(chemin, motif)) && !FICHIERS_EXCLUS.some((motif) => matchesGlob(chemin, motif));
