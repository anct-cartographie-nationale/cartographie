import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mergeScriptCovs } from '@bcoe/v8-coverage';
import { encodedMap, FlattenMap } from '@jridgewell/trace-mapping';
import { createCoverageMap } from '@vitest/istanbul-lib-coverage';
import { create, createContext } from '@vitest/istanbul-lib-report';
import convert from 'ast-v8-to-istanbul';
import { fromMapFileSource, fromSource } from 'convert-source-map';
import { parseAstAsync } from 'vitest/node';
import { estDansLePerimetre } from './perimetre.mjs';

const [dossierV8, dossierDuRapport] = process.argv.slice(2);

const PROJET_TURBOPACK = 'turbopack:///[project]/';

const AIDES_DE_TSX = new Set(['__defProp', '__name']);

const MODULE_TURBOPACK = '__turbopack_context__';

const AIDE_DE_TURBOPACK = /^__TURBOPACK__\w+__$/;

const estUneAideDeTsx = (noeud) =>
  noeud.type === 'VariableDeclarator' && noeud.id.type === 'Identifier' && AIDES_DE_TSX.has(noeud.id.name);

const estUneAideDeTurbopack = (noeud) =>
  noeud.type === 'EmptyStatement' ||
  (noeud.type === 'VariableDeclarator' && noeud.id.type === 'Identifier' && AIDE_DE_TURBOPACK.test(noeud.id.name)) ||
  (noeud.type === 'ExpressionStatement' &&
    noeud.expression.type === 'CallExpression' &&
    noeud.expression.callee.type === 'MemberExpression' &&
    noeud.expression.callee.object.type === 'Identifier' &&
    noeud.expression.callee.object.name === MODULE_TURBOPACK);

const aplatie = (sourceMap) => (sourceMap.sections ? encodedMap(new FlattenMap(sourceMap)) : sourceMap);

const adresseDeLaSource = (source, url) =>
  source.startsWith(PROJET_TURBOPACK)
    ? pathToFileURL(decodeURIComponent(source.slice(PROJET_TURBOPACK.length))).href
    : new URL(source, url).href;

const sourceMapDe = async (code, url) => {
  const commentaire = fromSource(code) ?? (await fromMapFileSource(code, (adresse) => readFile(new URL(adresse, url), 'utf8')));
  if (!commentaire) {
    return;
  }
  const sourceMap = aplatie(commentaire.toObject());
  return {
    ...sourceMap,
    sources: sourceMap.sources.map((source) => adresseDeLaSource(source, url))
  };
};

const estUnFichierDuPerimetre = (adresse) =>
  adresse.startsWith('file:') && estDansLePerimetre(relative(process.cwd(), fileURLToPath(adresse)));

const couvreLePerimetre = (sourceMap, url) =>
  sourceMap ? sourceMap.sources.some(estUnFichierDuPerimetre) : estUnFichierDuPerimetre(url);

const convertir = async ([url, executions]) => {
  const code = executions.find(({ source }) => source)?.source ?? (await readFile(new URL(url), 'utf8'));
  const sourceMap = await sourceMapDe(code, url);
  if (!couvreLePerimetre(sourceMap, url)) {
    return {};
  }
  const couverture = await convert({
    code,
    sourceMap,
    ast: await parseAstAsync(code, sourceMap ? {} : { lang: 'ts' }),
    coverage: { url, functions: mergeScriptCovs(executions).functions },
    wrapperLength: 0,
    ignoreNode: (noeud) => (estUneAideDeTsx(noeud) || estUneAideDeTurbopack(noeud) ? 'ignore-this-and-nested-nodes' : undefined)
  });
  return Object.fromEntries(
    Object.entries(couverture).filter(([chemin]) => estDansLePerimetre(relative(process.cwd(), chemin)))
  );
};

const scripts = (
  await Promise.all(
    (await readdir(dossierV8)).map(async (fichier) => JSON.parse(await readFile(join(dossierV8, fichier), 'utf8')).result)
  )
)
  .flat()
  .filter(
    ({ url, source }) =>
      url.startsWith('file:') && !url.includes('/node_modules/') && (source || existsSync(fileURLToPath(url)))
  );

const couvertures = await Promise.all([...Map.groupBy(scripts, ({ url }) => url)].map(convertir));

const carte = couvertures.reduce((acc, couverture) => {
  acc.merge(couverture);
  return acc;
}, createCoverageMap({}));

const contexte = createContext({ dir: dossierDuRapport, coverageMap: carte });

create('lcovonly', { projectRoot: process.cwd() }).execute(contexte);
create('json').execute(contexte);
create('text-summary').execute(contexte);
