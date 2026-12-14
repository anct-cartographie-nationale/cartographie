import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { createCoverageMap } from '@vitest/istanbul-lib-coverage';
import { create, createContext } from '@vitest/istanbul-lib-report';
import { estDansLePerimetre, SEUILS } from './perimetre.mjs';

const RAPPORT = 'coverage-total';

const DOSSIER_DES_SOURCES = '/src/';

const cheminDansLeDepot = (chemin) =>
  chemin.includes(DOSSIER_DES_SOURCES)
    ? chemin.slice(chemin.indexOf(DOSSIER_DES_SOURCES) + 1)
    : relative(process.cwd(), chemin);

const depuisLaRacine = (couvertures) =>
  Object.fromEntries(
    Object.values(couvertures).map((couverture) => {
      const chemin = cheminDansLeDepot(couverture.path);
      return [chemin, { ...couverture, path: chemin }];
    })
  );

const fusion = process.argv
  .slice(2)
  .map((fichier) => createCoverageMap(depuisLaRacine(JSON.parse(readFileSync(fichier, 'utf8')))))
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
