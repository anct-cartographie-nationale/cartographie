import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const DOSSIER = '.dependency-cruiser';

const TABLES_VIDES = {
  couches: {},
  app: { routes: {}, 'server-actions': {} },
  libraries: {},
  configuration: {},
  shared: {},
  'web-components': {},
  entrees: {}
};

const chemin = (table) => `${DOSSIER}/${table}.json`;

const ecrire = (table, contenu) => writeFile(chemin(table), contenu);

const ZONE_PARTAGEE = /^src\/(?:libraries|configuration|shared)\//;

const PREFIXE_NODE = /^node:/;

const COUCHE_D_UNE_FEATURE =
  /^src\/features\/([^/]+\/(?:abilities\/[^/]+\/)?(?:domain|query|presenter|injection|implementations|middlewares|ui))\//;

const ABILITY_D_UNE_FEATURE = /^src\/features\/([^/]+\/abilities\/[^/]+)\//;

const COUCHE_ALIGNEE =
  /^src\/features\/([^/]+\/(?:abilities\/[^/]+\/)?(?:(?:implementations|ui)\/[^/]+|domain|action|fixtures|middlewares))\//;

const FIN_DU_NOM_DE_ZONE = 3;

const OCTETS_PAR_MO = 1_048_576;

const TAMPON_DE_SORTIE_EN_MO = 1024;

const enJson = (contenu) => `${JSON.stringify(contenu, null, 2)}\n`;

const paquet = (cible) => {
  const segments = cible.split('node_modules/').at(-1).split('/');
  return segments[0].startsWith('@') ? segments.slice(0, 2).join('/') : segments[0];
};

const NOMS_DE_CIBLE = [
  [(cible) => cible.includes('node_modules/'), paquet],
  [(cible) => ZONE_PARTAGEE.test(cible), (cible) => cible.split('/').slice(1, FIN_DU_NOM_DE_ZONE).join('/')],
  [(cible) => cible.startsWith('src/'), (cible) => cible.slice('src/'.length)],
  [(cible) => cible === 'package.json', (cible) => cible],
  [() => true, (cible) => `node:${cible.replace(PREFIXE_NODE, '')}`]
];

const nomDeLaCible = (cible) => NOMS_DE_CIBLE.find(([concerne]) => concerne(cible))[1](cible);

const dossierDeLaCouche = (source) => source.match(COUCHE_D_UNE_FEATURE)?.[1] ?? source.match(ABILITY_D_UNE_FEATURE)[1];

const premierSegment = (source) => source.split('/')[2];

const depuisLeFichier = ({ from, to }) => [nomDeLaCible(to), from.slice('src/'.length)];

const depuisLeModule = ({ from, to }) => [nomDeLaCible(to), premierSegment(from)];

const LIGNES = [
  {
    regle: /^couches?-alignees?-(?!connue)/,
    table: 'couches',
    ligne: ({ from, to }) => [nomDeLaCible(to), from.match(COUCHE_ALIGNEE)[1]]
  },
  {
    regle: /^couches?-(?!alignee|connue)/,
    table: 'couches',
    ligne: ({ from, to }) => [nomDeLaCible(to), dossierDeLaCouche(from)]
  },
  { regle: /^imports-d-une-route$/, table: 'routes', ligne: depuisLeFichier },
  { regle: /^imports-d-une-server-action$/, table: 'server-actions', ligne: depuisLeFichier },
  { regle: /^imports-d-une-library$/, table: 'libraries', ligne: depuisLeModule },
  { regle: /^imports-d-un-module-de-configuration$/, table: 'configuration', ligne: depuisLeModule },
  { regle: /^imports-de-shared$/, table: 'shared', ligne: depuisLeFichier },
  { regle: /^imports-des-web-components$/, table: 'web-components', ligne: depuisLeFichier },
  {
    regle: /^entrees-d/,
    table: 'entrees',
    ligne: ({ to }) => [to.split('/').slice(1, FIN_DU_NOM_DE_ZONE).join('/'), to.split('/').slice(FIN_DU_NOM_DE_ZONE).join('/')]
  }
];

const ligneDe = (violation) => LIGNES.find(({ regle }) => regle.test(violation.rule.name));

const ajouter = (tables, { table, cible, origine }) => ({
  ...tables,
  [table]: {
    ...tables[table],
    [cible]: [...new Set([...(tables[table]?.[cible] ?? []), origine])]
  }
});

const trier = (table = {}) =>
  Object.fromEntries(
    Object.entries(table)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([cible, origines]) => [cible, [...origines].sort()])
  );

const anciennes = await Promise.all(
  Object.keys(TABLES_VIDES).map(async (table) => [table, await readFile(chemin(table), 'utf8')])
);

const restaurer = () => Promise.all(anciennes.map(([table, contenu]) => ecrire(table, contenu)));

await Promise.all(Object.entries(TABLES_VIDES).map(([table, vide]) => ecrire(table, enJson(vide))));

const cruise = spawnSync('pnpm', ['--silent', 'lint:imports', '--output-type', 'json'], {
  encoding: 'utf8',
  maxBuffer: TAMPON_DE_SORTIE_EN_MO * OCTETS_PAR_MO
});

const violations = await Promise.resolve(cruise.stdout)
  .then((sortie) => JSON.parse(sortie).summary.violations)
  .catch(async (erreur) => {
    await restaurer();
    throw erreur;
  });

const horsTables = violations.filter((violation) => !ligneDe(violation));

if (horsTables.length > 0) {
  await restaurer();
  process.stderr.write(
    `${[
      'Ces imports ne relèvent d’aucune table : corrige-les avant de régénérer.',
      ...horsTables.map(({ rule, from, to }) => `  ${rule.name} : ${from} → ${to}`)
    ].join('\n')}\n`
  );
  process.exit(1);
}

const tables = violations.reduce((acc, violation) => {
  const { table, ligne } = ligneDe(violation);
  const [cible, origine] = ligne(violation);
  return ajouter(acc, { table, cible, origine });
}, {});

await Promise.all(
  Object.keys(TABLES_VIDES).map((table) =>
    ecrire(
      table,
      enJson(
        table === 'app'
          ? { routes: trier(tables.routes), 'server-actions': trier(tables['server-actions']) }
          : trier(tables[table])
      )
    )
  )
);

spawnSync('pnpm', ['exec', 'biome', 'format', '--write', DOSSIER], { stdio: 'ignore' });

process.stdout.write(
  `${Object.entries(tables)
    .map(([table, lignes]) => `${table} : ${Object.values(lignes).flat().length} lignes`)
    .join('\n')}\n`
);
