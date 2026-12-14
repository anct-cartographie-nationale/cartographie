import { readFileSync } from 'node:fs';
import { matchesGlob, relative } from 'node:path';
import { createCoverageMap } from '@vitest/istanbul-lib-coverage';
import { create, createContext } from '@vitest/istanbul-lib-report';
import { FICHIERS_COUVERTS, FICHIERS_EXCLUS, SEUILS } from './perimetre.mjs';

const RAPPORT = 'coverage-total';

const estDansLePerimetre = (fichier) => {
  const chemin = relative(process.cwd(), fichier);
  return (
    FICHIERS_COUVERTS.some((motif) => matchesGlob(chemin, motif)) &&
    !FICHIERS_EXCLUS.some((motif) => matchesGlob(chemin, motif))
  );
};

const fusion = process.argv
  .slice(2)
  .map((fichier) => createCoverageMap(JSON.parse(readFileSync(fichier, 'utf8'))))
  .reduce((acc, suite) => {
    acc.merge(suite);
    return acc;
  }, createCoverageMap({}));

const carte = createCoverageMap(
  Object.fromEntries(Object.entries(fusion.toJSON()).filter(([fichier]) => estDansLePerimetre(fichier)))
);

const contexte = createContext({ dir: RAPPORT, coverageMap: carte, defaultSummarizer: 'nested' });

create('html', { subdir: 'rapport' }).execute(contexte);
create('lcovonly', { projectRoot: process.cwd() }).execute(contexte);
create('json-summary').execute(contexte);
create('text-summary').execute(contexte);

const total = carte.getCoverageSummary();

const insuffisantes = Object.entries(SEUILS).filter(([mesure, seuil]) => total[mesure].pct < seuil);

process.stderr.write(
  insuffisantes
    .map(([mesure, seuil]) => `Couverture des ${mesure} (${total[mesure].pct} %) sous le seuil de ${seuil} %\n`)
    .join('')
);

process.exitCode = insuffisantes.length > 0 ? 1 : 0;
