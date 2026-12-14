export const FICHIERS_COUVERTS = ['src/**/*.{ts,tsx}'];

export const FICHIERS_EXCLUS = [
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

export const SEUILS = { lines: 46, statements: 46, functions: 38, branches: 42 };
