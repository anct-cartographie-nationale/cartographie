const { readdirSync, readFileSync } = require('node:fs');
const { parse } = require('yaml');

const FEATURES_A_ALIGNER = parse(readFileSync('.alint.yml', 'utf8')).vars.features_a_aligner.slice(1, -1).split(',').join('|');

const FEATURE_A_ALIGNER = `(?:${FEATURES_A_ALIGNER})`;

const FEATURE_ALIGNEE = `(?!${FEATURE_A_ALIGNER}/)[^/]+`;

const donnees = (nom) => require(`./.dependency-cruiser/${nom}.json`);

const {
  'dev-dependencies-admises': DEV_DEPENDENCIES_ADMISES,
  'hors-de-src-admis': HORS_DE_SRC_ADMIS,
  'racine-du-depot-admise': RACINE_DU_DEPOT_ADMISE,
  'racine-d-une-feature-admise': RACINE_D_UNE_FEATURE_ADMISE,
  'serveur-admis-dans-un-client': SERVEUR_ADMIS_DANS_UN_CLIENT
} = donnees('global');

const { routes: ROUTES_ADMISES, 'server-actions': SERVER_ACTIONS_ADMISES } = donnees('app');

const IMPORTS_ADMIS_DES_COUCHES = donnees('couches');

const IMPORTS_ADMIS_DES_LIBRARIES = donnees('libraries');

const IMPORTS_ADMIS_DE_LA_CONFIGURATION = donnees('configuration');

const IMPORTS_ADMIS_DE_SHARED = donnees('shared');

const IMPORTS_ADMIS_DES_WEB_COMPONENTS = donnees('web-components');

const ENTREES_ADMISES = donnees('entrees');

const CONFINEMENT = donnees('confinement');

const FICHIER_DE_TEST = '[.](?:spec|e2e|steps|stories)[.]tsx?$';

const SUPPORT_DE_SPECIFICATION = '[.]cucumber[.]ts$';

const MODULES_NODE_DEPRECIES = [
  '^v8/tools/codemap$',
  '^v8/tools/consarray$',
  '^v8/tools/csvparser$',
  '^v8/tools/logreader$',
  '^v8/tools/profile_view$',
  '^v8/tools/profile$',
  '^v8/tools/SourceMap$',
  '^v8/tools/splaytree$',
  '^v8/tools/tickprocessor-driver$',
  '^v8/tools/tickprocessor$',
  '^node-inspect/lib/_inspect$',
  '^node-inspect/lib/internal/inspect_client$',
  '^node-inspect/lib/internal/inspect_repl$',
  '^async_hooks$',
  '^punycode$',
  '^domain$',
  '^constants$',
  '^sys$',
  '^_linklist$',
  '^_stream_wrap$'
];

const cles = (table) => Object.keys(table);

const litteral = (chemin) =>
  chemin.replace(/[.()[\]$^+?*{}|\\]/g, (caractere) => (caractere === ']' ? '\\]' : `[${caractere}]`));

const AVEC_EXTENSION = /[.][a-z]+$/;

const MODULE_DE_SRC = /^(?:app|libraries|configuration|features|shared|web-components|styles|content)\/|^env[.]/;

const DOSSIER_DE_FEATURE = /^([^/]+)(?:\/abilities\/([^/]+))?(?:\/([^/]+))?(?:\/([^/]+))?$/;

const MODULE_TYPESCRIPT = /[.]tsx?$/;

const DIRECTIVE_USE_CLIENT = /^\s*['"]use client['"]/;

const fichier = (chemin) => `^${litteral(`src/${chemin}`)}$`;

const dossier = (chemin) => `^${litteral(`src/${chemin}`)}/`;

const emplacement = (chemin) => (AVEC_EXTENSION.test(chemin) ? fichier(chemin) : dossier(chemin));

const CIBLES = [
  [(nom) => nom.startsWith('node:'), (nom) => `^(?:node:)?${nom.slice('node:'.length)}$`],
  [(nom) => nom === 'package.json', () => '^package[.]json$'],
  [(nom) => MODULE_DE_SRC.test(nom), emplacement],
  [() => true, (nom) => `node_modules/${nom}/`]
];

const cible = (nom) => CIBLES.find(([concerne]) => concerne(nom))[1](nom);

const parModule = (table) =>
  Object.fromEntries(
    Object.entries(
      Object.groupBy(
        Object.entries(table).flatMap(([cibleAdmise, modules]) => modules.map((module) => ({ module, cibleAdmise }))),
        ({ module }) => module
      )
    ).map(([module, lignes]) => [module, lignes.map(({ cibleAdmise }) => cibleAdmise)])
  );

const OUTILS_DE_TEST = [
  'vitest',
  '@cucumber/cucumber',
  '@arckit/cucumber',
  'node:assert',
  'storybook',
  '@storybook/nextjs-vite',
  'libraries/temoin'
].map(cible);

const exceptions = (nom, table, regle) =>
  Object.entries(table).map(([de, admis]) => ({
    name: `${nom} (${de})`,
    severity: 'error',
    comment: `Exception de ${nom} : ce fichier n'importe en plus que ${admis.join(', ')}`,
    ...regle(de, admis)
  }));

const GLOBAL = [
  {
    name: 'pas-de-cycle',
    severity: 'error',
    comment: 'Aucun cycle, imports de type compris : un module ne dépend pas, même indirectement, de ce qui dépend de lui',
    from: {},
    to: { circular: true }
  },
  {
    name: 'pas-d-orphelin',
    severity: 'error',
    comment:
      'Un module de src/ est importé ou importe : sinon il ne sert plus. Next.js charge les route.ts de src/app par convention',
    from: { orphan: true, path: '^src/', pathNot: ['[.]d[.]ts$', '^src/app/.+/route[.]ts$'] },
    to: {}
  },
  {
    name: 'import-resolu',
    severity: 'error',
    comment: 'Tout import se résout vers un fichier ou un paquet existant',
    from: {},
    to: { couldNotResolve: true }
  },
  {
    name: 'paquet-declare',
    severity: 'error',
    comment: 'Un paquet importé est déclaré dans package.json',
    from: {},
    to: { dependencyTypes: ['npm-no-pkg', 'npm-unknown'] }
  },
  {
    name: 'paquet-declare-une-seule-fois',
    severity: 'error',
    comment: "Un paquet n'est déclaré que dans une section de package.json",
    from: {},
    to: { moreThanOneDependencyType: true, dependencyTypesNot: ['type-only'] }
  },
  {
    name: 'paquet-non-deprecie',
    severity: 'error',
    comment: 'Aucun paquet déprécié',
    from: {},
    to: { dependencyTypes: ['deprecated'] }
  },
  {
    name: 'module-node-non-deprecie',
    severity: 'error',
    comment: 'Aucun module de Node déprécié',
    from: {},
    to: { dependencyTypes: ['core'], path: MODULES_NODE_DEPRECIES }
  },
  {
    name: 'pas-de-dev-dependency-en-production',
    severity: 'error',
    comment: "Le code de production n'importe aucune devDependency : elle n'est pas installée en production",
    from: { path: '^src/', pathNot: [FICHIER_DE_TEST, SUPPORT_DE_SPECIFICATION, ...cles(DEV_DEPENDENCIES_ADMISES)] },
    to: { dependencyTypes: ['npm-dev'] }
  },
  ...exceptions('pas-de-dev-dependency-en-production', DEV_DEPENDENCIES_ADMISES, (de, admis) => ({
    from: { path: de },
    to: { dependencyTypes: ['npm-dev'], pathNot: admis }
  })),
  {
    name: 'pas-d-import-d-un-test',
    severity: 'error',
    comment: "Aucun fichier n'importe un test",
    from: {},
    to: { path: FICHIER_DE_TEST }
  },
  {
    name: 'support-de-specification-reserve-aux-steps',
    severity: 'error',
    comment: "Le support partagé d'une spécification n'est importé que par les steps",
    from: { pathNot: '[.]steps[.]ts$' },
    to: { path: SUPPORT_DE_SPECIFICATION }
  },
  {
    name: 'test-de-bout-en-bout-isole',
    severity: 'error',
    comment: "Un test de bout en bout n'importe que Playwright et ses fixtures : il ne connaît de l'application que ses pages",
    from: { path: '[.]e2e[.]ts$' },
    to: { pathNot: ['node_modules/@playwright/test/', '^playwright[.]fixtures[.]ts$'] }
  },
  {
    name: 'rien-hors-de-src',
    severity: 'error',
    comment: "Le code de src/ n'importe rien hors de src/, sauf des paquets",
    from: { path: '^src/', pathNot: cles(HORS_DE_SRC_ADMIS) },
    to: { pathNot: ['^src/', '^node_modules/'], dependencyTypesNot: ['core'] }
  },
  ...exceptions('rien-hors-de-src', HORS_DE_SRC_ADMIS, (de, admis) => ({
    from: { path: de },
    to: { pathNot: ['^src/', '^node_modules/', ...admis], dependencyTypesNot: ['core'] }
  })),
  {
    name: 'racine-du-depot',
    severity: 'error',
    comment: "Les fichiers de configuration des outils n'importent que des paquets",
    from: { pathNot: ['^src/', ...cles(RACINE_DU_DEPOT_ADMISE)] },
    to: { pathNot: '^node_modules/', dependencyTypesNot: ['core'] }
  },
  ...exceptions('racine-du-depot', RACINE_DU_DEPOT_ADMISE, (de, admis) => ({
    from: { path: de },
    to: { pathNot: ['^node_modules/', ...admis], dependencyTypesNot: ['core'] }
  }))
];

const dansUneFeatureAlignee = (...suites) => `^src/features/${FEATURE_ALIGNEE}/(?:|abilities/[^/]+/)(?:${suites.join('|')})`;

const IMPORTS_D_UN_POINT_D_ENTREE = dansUneFeatureAlignee(
  'ui/(?:pages|layouts|slots|presenters|filtres)/',
  'action/[^/]+[.]key[.]ts$',
  'domain/',
  'implementations/'
);

const IMPORTS_D_UNE_ROUTE = [
  IMPORTS_D_UN_POINT_D_ENTREE,
  `^src/features/${FEATURE_A_ALIGNER}/index[.]ts$`,
  '^src/features/[^/]+/middlewares/',
  `^src/features/${FEATURE_A_ALIGNER}/(?:domain|injection)/`,
  `^src/features/${FEATURE_A_ALIGNER}/abilities/[^/]+/(?:domain|query|implementations|injection)/`,
  '^src/app/_actions/',
  '^src/configuration/nextjs/index[.]ts$',
  '^src/configuration/telemetry/[^/]+/(?:index|server)[.]ts$',
  '^src/libraries/nextjs/',
  ...['next', 'react', '@arckit/nextjs'].map(cible)
];

const IMPORTS_D_UNE_SERVER_ACTION = [
  '^src/features/[^/]+/middlewares/',
  dansUneFeatureAlignee('domain/', 'implementations/', 'action/[^/]+[.](?:validation|errors|transfer)[.]ts$', 'ui/presenters/'),
  `^src/features/${FEATURE_A_ALIGNER}/domain/`,
  `^src/features/${FEATURE_A_ALIGNER}/abilities/[^/]+/(?:domain|implementations)/`,
  '^src/configuration/telemetry/[^/]+/server[.]ts$',
  cible('@arckit/nextjs')
];

const zoneDeFichiers = ({ regle, nom, path, pathNot, socle, table }) => {
  const admis = parModule(table);
  return [
    {
      name: regle,
      severity: 'error',
      comment: `${nom} n'importe que ce que sa règle admet ; le reste est une ligne de sa table d'imports admis`,
      from: { path, pathNot: [FICHIER_DE_TEST, ...pathNot, ...cles(admis).map(fichier)] },
      to: { pathNot: socle }
    },
    ...Object.entries(admis).map(([module, noms]) => ({
      name: `${regle} (${module})`,
      severity: 'error',
      comment: `Exception : ce fichier importe en plus ${noms.join(', ')}`,
      from: { path: fichier(module) },
      to: { pathNot: [...socle, ...noms.map(cible)] }
    }))
  ];
};

const APP = [
  ...zoneDeFichiers({
    regle: 'imports-d-une-route',
    nom: 'Une route compose : elle',
    path: ['^src/app/', '^src/instrumentation(?:-client)?[.]ts$', '^src/proxy[.]ts$'],
    pathNot: ['^src/app/_actions/'],
    socle: IMPORTS_D_UNE_ROUTE,
    table: ROUTES_ADMISES
  }),
  ...zoneDeFichiers({
    regle: 'imports-d-une-server-action',
    nom: 'Une server action compose : elle',
    path: '^src/app/_actions/',
    pathNot: [],
    socle: IMPORTS_D_UNE_SERVER_ACTION,
    table: SERVER_ACTIONS_ADMISES
  })
];

const FEATURES = [
  {
    name: 'feature-sans-app',
    severity: 'error',
    comment: "Une feature n'importe ni app/ ni les web components : ce sont les points d'entrée qui l'importent",
    from: { path: '^src/features/' },
    to: { path: '^src/(?:app|web-components)/' }
  },
  {
    name: 'feature-isolee',
    severity: 'error',
    comment: "Une feature n'importe aucune autre feature : seuls les points d'entrée composent plusieurs features",
    from: { path: '^src/features/([^/]+)/' },
    to: { path: '^src/features/', pathNot: '^src/features/$1/' }
  },
  {
    name: 'ability-isolee',
    severity: 'error',
    comment: "Une ability n'importe aucune autre ability",
    from: { path: '^src/features/([^/]+)/abilities/([^/]+)/' },
    to: { path: '^src/features/$1/abilities/', pathNot: '^src/features/$1/abilities/$2/' }
  },
  {
    name: 'racine-d-une-feature-sans-ses-abilities',
    severity: 'error',
    comment:
      "La racine d'une feature n'importe pas ses abilities ; seule l'entrée index.ts d'une feature à aligner les réexporte",
    from: {
      path: '^src/features/([^/]+)/',
      pathNot: [
        '^src/features/[^/]+/abilities/',
        '^src/features/[^/]+/index[.]ts$',
        ...cles(RACINE_D_UNE_FEATURE_ADMISE).map(fichier)
      ]
    },
    to: { path: '^src/features/$1/abilities/' }
  },
  ...exceptions('racine-d-une-feature-sans-ses-abilities', RACINE_D_UNE_FEATURE_ADMISE, (de, admis) => ({
    from: { path: fichier(de) },
    to: { path: '^src/features/[^/]+/abilities/', pathNot: admis.map(cible) }
  })),
  {
    name: 'feature-sans-son-entree',
    severity: 'error',
    comment: "Un module d'une feature n'importe pas l'entrée de sa feature : il importe ses voisins",
    from: { path: '^src/features/([^/]+)/.+/' },
    to: { path: '^src/features/$1/index[.]ts$' }
  },
  {
    name: 'entree-d-une-feature',
    severity: 'error',
    comment: "L'entrée d'une feature ne fait que réexporter ses abilities et ses clés",
    from: { path: '^src/features/([^/]+)/index[.]ts$' },
    to: { pathNot: '^src/features/$1/(?:abilities|injection)/' }
  },
  {
    name: 'entree-d-une-ability',
    severity: 'error',
    comment: "L'entrée d'une ability ne fait que réexporter ses modules",
    from: { path: '^src/features/([^/]+)/abilities/([^/]+)/index[.]ts$' },
    to: { pathNot: '^src/features/$1/abilities/$2/' }
  },
  {
    name: 'test-unitaire-sans-fixture',
    severity: 'error',
    comment: "Un test unitaire ou une story n'importe aucune fixture : il écrit ses valeurs",
    from: { path: `^src/features/${FEATURE_ALIGNEE}/.+[.](?:spec|stories)[.]tsx?$` },
    to: { path: '/fixtures/' }
  }
];

const SOCLES_DES_COUCHES = {
  domain: ['zod'],
  fixtures: ['libraries/inclusion-numerique-api'],
  query: ['rxjs', 'libraries/inclusion-numerique-api', 'libraries/lieux-cache'],
  presenter: [],
  injection: ['piqure', '@arckit/nextjs'],
  implementations: ['react-email', 'libraries/email', 'libraries/react-email', 'env.server.ts'],
  middlewares: ['next', '@arckit/nextjs', 'libraries/collectivites', 'libraries/nextjs'],
  ui: [
    'react',
    'react-icons',
    '@arckit/daisyui',
    'configuration/telemetry',
    'libraries/injection',
    'libraries/nextjs',
    'libraries/reactivity',
    'libraries/ui',
    'libraries/utils',
    'shared/hooks',
    'shared/injection',
    'shared/ui'
  ],
  racine: []
};

const COUCHES = cles(SOCLES_DES_COUCHES).filter((couche) => couche !== 'racine');

const COUCHES_PAR_NIVEAU = {
  feature: ['domain', 'fixtures', 'injection', 'middlewares'],
  ability: COUCHES.filter((couche) => couche !== 'middlewares' && couche !== 'fixtures')
};

const VOISINES = {
  domain: ['domain'],
  fixtures: ['fixtures'],
  query: ['domain', 'injection', 'query'],
  presenter: ['domain', 'presenter'],
  injection: ['domain', 'injection'],
  implementations: ['domain', 'implementations'],
  middlewares: ['domain', 'middlewares'],
  ui: ['domain', 'injection', 'presenter', 'query', 'ui'],
  racine: ['domain', 'injection']
};

const racineDe = ({ feature, ability }) =>
  ability ? `^src/features/${feature}/abilities/${ability}/` : `^src/features/${feature}/`;

const admisDans = ({ feature, ability, couche }, supplementaires) => [
  ...[racineDe({ feature }), ...(ability ? [racineDe({ feature, ability })] : [])].map(
    (racine) => `${racine}(?:${VOISINES[couche].join('|')})/`
  ),
  ...(couche === 'racine' ? [racineDe({ feature, ability })] : []),
  ...(couche === 'racine' && ability ? [`${racineDe({ feature })}[^/]+${SUPPORT_DE_SPECIFICATION}`] : []),
  ...[...SOCLES_DES_COUCHES[couche], ...supplementaires].map(cible),
  ...OUTILS_DE_TEST
];

const depuisLaCouche = (racine, couche) =>
  couche === 'racine'
    ? { path: racine, pathNot: [`${racine}(?:${COUCHES.join('|')})/`, `${racine}index[.]ts$`] }
    : { path: `${racine}${couche}/`, pathNot: [] };

const DOSSIERS_ADMIS = parModule(IMPORTS_ADMIS_DES_COUCHES);

const emplacementDuDossier = (chemin) => {
  const [, feature, ability, couche, sous] = chemin.match(DOSSIER_DE_FEATURE);
  return { feature, ability, couche: couche ?? 'racine', sous };
};

const FEATURE_CAPTUREE = { feature: `(${FEATURES_A_ALIGNER})` };

const ABILITY_CAPTUREE = { feature: `(${FEATURES_A_ALIGNER})`, ability: '([^/]+)' };

const DOSSIER_A_ALIGNER = new RegExp(`^${FEATURE_A_ALIGNER}/`);

const DOSSIERS_A_ALIGNER = cles(DOSSIERS_ADMIS).filter((chemin) => DOSSIER_A_ALIGNER.test(chemin));

const DOSSIERS_ALIGNES = cles(DOSSIERS_ADMIS).filter((chemin) => !DOSSIER_A_ALIGNER.test(chemin));

const DEPUIS_LES_DOSSIERS_ADMIS = DOSSIERS_A_ALIGNER.map((chemin) => ({
  chemin,
  depuis: depuisLaCouche(racineDe(emplacementDuDossier(chemin)), emplacementDuDossier(chemin).couche)
}));

const horsDesDossiersAdmis = (couche) =>
  DEPUIS_LES_DOSSIERS_ADMIS.filter(({ chemin }) => emplacementDuDossier(chemin).couche === couche).map(
    ({ depuis }) => depuis.path
  );

const regleDeCouche = (niveau, capturee, referencee) => (couche) => {
  const { path, pathNot } = depuisLaCouche(racineDe(capturee), couche);
  return {
    name: `couche-${couche}-d-une-${niveau}`,
    severity: 'error',
    comment: `Ce que la couche ${couche} d'une ${niveau} peut importer : ses couches voisines, son socle, et les lignes de sa table`,
    from: {
      path,
      pathNot: [
        ...pathNot,
        ...horsDesDossiersAdmis(couche),
        ...(niveau === 'feature' ? ['^src/features/[^/]+/abilities/'] : [])
      ]
    },
    to: { pathNot: admisDans({ ...referencee, couche }, []) }
  };
};

const COUCHES_REGLES = [
  ...COUCHES_PAR_NIVEAU.feature.map(regleDeCouche('feature', FEATURE_CAPTUREE, { feature: '$1' })),
  ...[...COUCHES_PAR_NIVEAU.ability, 'racine'].map(
    regleDeCouche('ability', ABILITY_CAPTUREE, { feature: '$1', ability: '$2' })
  ),
  {
    name: 'couche-connue',
    severity: 'error',
    comment:
      "La racine d'une feature ne contient que son entrée, ses abilities, son domaine, ses données de test, ses clés et ses middlewares",
    from: {
      path: `^src/features/${FEATURE_A_ALIGNER}/`,
      pathNot: `^src/features/[^/]+/(?:abilities|index[.]ts$|[^/]+${SUPPORT_DE_SPECIFICATION}|${COUCHES_PAR_NIVEAU.feature.join('|')})`
    },
    to: {}
  },
  ...DEPUIS_LES_DOSSIERS_ADMIS.map(({ chemin, depuis }) => ({
    name: `couches (${chemin})`,
    severity: 'error',
    comment: `Exception des couches : ${chemin} importe en plus ${DOSSIERS_ADMIS[chemin].join(', ')}`,
    from: depuis,
    to: { pathNot: admisDans(emplacementDuDossier(chemin), DOSSIERS_ADMIS[chemin]) }
  })),
  {
    name: 'ui-sans-jsx-sans-composant',
    severity: 'error',
    comment: "Un fichier de l'UI sans JSX, hors entrée, n'importe aucun composant",
    from: { path: `^src/features/${FEATURE_A_ALIGNER}/.+/ui/.+[.]ts$`, pathNot: '/index[.]ts$' },
    to: { path: '^src/features/.+/ui/.+[.]tsx$' }
  }
];

const SOCLE_D_UN_COMPOSANT = [
  'react',
  'react-icons',
  '@arckit/daisyui',
  'configuration/telemetry',
  'libraries/injection',
  'libraries/nextjs',
  'libraries/reactivity',
  'libraries/ui',
  'libraries/utils',
  'shared/hooks',
  'shared/injection',
  'shared/ui'
];

const SOCLES_DES_COUCHES_ALIGNEES = {
  domain: ['zod'],
  action: ['zod', 'piqure', '@arckit/nextjs'],
  fixtures: ['libraries/inclusion-numerique-api'],
  middlewares: ['next', '@arckit/nextjs', 'libraries/collectivites', 'libraries/nextjs'],
  'implementations/email': ['react-email', 'libraries/email', 'libraries/react-email', 'env.server.ts'],
  'implementations/lieux-cache': ['libraries/inclusion-numerique-api', 'libraries/lieux-cache'],
  'implementations/geoplateforme': ['effect', 'libraries/geoplateforme'],
  'implementations/memory': ['libraries/nextjs/shared-across-bundles.ts'],
  'implementations/rxjs': ['rxjs', 'libraries/reactivity', 'libraries/injection'],
  'implementations/carte-facile': ['carte-facile'],
  'implementations/supercluster': ['mutable-supercluster'],
  'ui/pages': SOCLE_D_UN_COMPOSANT,
  'ui/layouts': SOCLE_D_UN_COMPOSANT,
  'ui/components': SOCLE_D_UN_COMPOSANT,
  'ui/slots': SOCLE_D_UN_COMPOSANT,
  'ui/forms': [...SOCLE_D_UN_COMPOSANT, '@arckit/form', '@arckit/nextjs', 'configuration/nextjs', 'react-hot-toast', 'zod'],
  'ui/labels': ['react', 'react-icons', 'libraries/ui'],
  'ui/filtres': ['libraries/nextjs'],
  'ui/hooks': ['react', 'libraries/injection', 'libraries/nextjs', 'libraries/reactivity', 'shared/hooks', 'shared/injection'],
  'ui/columns': ['react', 'react-icons', 'libraries/ui'],
  'ui/presenters': [],
  'ui/search-params': []
};

const sousDossiersDe = (couche) =>
  cles(SOCLES_DES_COUCHES_ALIGNEES)
    .filter((nom) => nom.startsWith(`${couche}/`))
    .map((nom) => nom.slice(`${couche}/`.length));

const TECHNIQUES = sousDossiersDe('implementations');

const ROLES = sousDossiersDe('ui');

const VOISINES_ALIGNEES = {
  domain: () => ['domain/'],
  action: () => ['domain/', 'action/'],
  fixtures: () => ['domain/', 'fixtures/'],
  middlewares: () => ['domain/', 'implementations/', 'middlewares/'],
  implementations: (technique) => ['domain/', `implementations/${technique}/`],
  ui: () => ['domain/', 'action/[^/]+[.](?:key|validation)[.]ts$', 'ui/']
};

const nomDeCouche = ({ couche, sous }) => [couche, sous].filter(Boolean).join('/');

const admisDansUneFeatureAlignee = ({ feature, ability, couche, sous }, supplementaires) => [
  ...[racineDe({ feature }), ...(ability ? [racineDe({ feature, ability })] : [])].flatMap((racine) =>
    VOISINES_ALIGNEES[couche](sous).map((voisine) => `${racine}${voisine}`)
  ),
  ...[...(SOCLES_DES_COUCHES_ALIGNEES[nomDeCouche({ couche, sous })] ?? []), ...supplementaires].map(cible),
  ...OUTILS_DE_TEST
];

const DEPUIS_LES_DOSSIERS_ALIGNES = DOSSIERS_ALIGNES.map((chemin) => `^src/features/${litteral(chemin)}/`);

const NIVEAUX = [
  { niveau: 'feature', capturee: { feature: `(${FEATURE_ALIGNEE})` }, referencee: { feature: '$1' }, sousReference: '$2' },
  {
    niveau: 'ability',
    capturee: { feature: `(${FEATURE_ALIGNEE})`, ability: '([^/]+)' },
    referencee: { feature: '$1', ability: '$2' },
    sousReference: '$3'
  }
];

const COUCHES_DE_LA_FEATURE_SEULE = ['fixtures', 'middlewares'];

const regleDeCoucheAlignee = (nom) =>
  NIVEAUX.filter(({ niveau }) => niveau === 'feature' || !COUCHES_DE_LA_FEATURE_SEULE.includes(nom)).map(
    ({ niveau, capturee, referencee }) => {
      const [couche, sous] = nom.split('/');
      return {
        name: `couche-alignee-${nom.replace('/', '-')}-d-une-${niveau}`,
        severity: 'error',
        comment: `Ce que ${nom}/ d'une ${niveau} peut importer : ses couches voisines, son socle, et les lignes de sa table`,
        from: { path: `${racineDe(capturee)}${nom}/`, pathNot: DEPUIS_LES_DOSSIERS_ALIGNES },
        to: { pathNot: admisDansUneFeatureAlignee({ ...referencee, couche, sous }, []) }
      };
    }
  );

const COUCHES_ALIGNEES_REGLES = [
  ...cles(SOCLES_DES_COUCHES_ALIGNEES).flatMap(regleDeCoucheAlignee),
  ...NIVEAUX.map(({ niveau, capturee, referencee, sousReference }) => ({
    name: `couche-alignee-implementations-autre-d-une-${niveau}`,
    severity: 'error',
    comment:
      "Une technique sans socle n'importe que le domaine, elle-même et les lignes de sa table ; un socle se déclare dans SOCLES_DES_COUCHES_ALIGNEES",
    from: {
      path: `${racineDe(capturee)}implementations/([^/]+)/`,
      pathNot: [...DEPUIS_LES_DOSSIERS_ALIGNES, `/implementations/(?:${TECHNIQUES.join('|')})/`]
    },
    to: { pathNot: admisDansUneFeatureAlignee({ ...referencee, couche: 'implementations', sous: sousReference }, []) }
  })),
  ...DOSSIERS_ALIGNES.map((chemin) => ({
    name: `couches-alignees (${chemin})`,
    severity: 'error',
    comment: `Exception des couches : ${chemin} importe en plus ${DOSSIERS_ADMIS[chemin].join(', ')}`,
    from: { path: `^src/features/${litteral(chemin)}/` },
    to: { pathNot: admisDansUneFeatureAlignee(emplacementDuDossier(chemin), DOSSIERS_ADMIS[chemin]) }
  })),
  {
    name: 'specification-d-une-feature-alignee',
    severity: 'error',
    comment:
      "Les steps et les hooks Cucumber n'importent que leur feature, ses libraries de test et les données du Dataspace en mémoire",
    from: { path: `^src/features/(${FEATURE_ALIGNEE})/.*[.](?:steps|cucumber)[.]ts$` },
    to: {
      pathNot: [
        '^src/features/$1/',
        ...['libraries/inclusion-numerique-api', 'libraries/lieux-cache', 'libraries/collectivites', 'rxjs'].map(cible),
        ...OUTILS_DE_TEST
      ]
    }
  },
  {
    name: 'couche-alignee-connue',
    severity: 'error',
    comment: "Un module d'une feature vit dans une couche et un rôle connus, ou est une spécification à sa racine",
    from: {
      path: `^src/features/${FEATURE_ALIGNEE}/`,
      pathNot: [
        dansUneFeatureAlignee(
          'domain/',
          'action/',
          'implementations/[^/]+/',
          `ui/(?:${ROLES.join('|')})/`,
          '[^/]+[.](?:steps|cucumber)[.]ts$'
        ),
        `^src/features/[^/]+/(?:${COUCHES_DE_LA_FEATURE_SEULE.join('|')})/`
      ]
    },
    to: {}
  },
  {
    name: 'ui-alignee-sans-jsx-sans-composant',
    severity: 'error',
    comment: "Un fichier de l'UI sans JSX (présentateur, filtre, libellés, état d'URL, colonnes) n'importe aucun composant",
    from: { path: `^src/features/${FEATURE_ALIGNEE}/(?:|.+/)ui/.+[.]ts$` },
    to: { path: '^src/features/.+/ui/(?:pages|layouts|slots|components|forms)/.+[.]tsx$' }
  },
  {
    name: 'slot-injecte-par-un-point-d-entree',
    severity: 'error',
    comment:
      "Un slot est injecté par app/ ou par le web component : ni une page, ni un layout, ni un composant, ni un formulaire ne l'importe",
    from: { path: '^src/features/.+/ui/(?:pages|layouts|components|forms)/', pathNot: '[.]stories[.]tsx$' },
    to: { path: '^src/features/.+/ui/slots/' }
  },
  {
    name: 'cle-sans-story',
    severity: 'error',
    comment: "Une clé d'injection est fournie par au moins une story, qui montre l'écran qui la lit",
    from: { path: '[.]stories[.]tsx$' },
    module: { path: '^src/features/.+/action/.+[.]key[.]ts$', numberOfDependentsLessThan: 1 }
  }
];

const sousDossiers = (racine) =>
  readdirSync(racine, { withFileTypes: true })
    .filter((entree) => entree.isDirectory())
    .map((entree) => entree.name);

const zoneDeModules = ({ racine, nom, regles, entrees, interdits, table }) => {
  const admis = parModule(table);
  const admisDansLeModule = (module, supplementaires) => [
    `^src/${racine}/${module}/`,
    ...OUTILS_DE_TEST,
    ...supplementaires.map(cible)
  ];
  return [
    {
      name: regles.sansMetier,
      severity: 'error',
      comment: `${nom} n'importe ni ${interdits.join(', ni ')}`,
      from: { path: `^src/${racine}/` },
      to: { path: `^src/(?:${interdits.join('|')})/` }
    },
    ...sousDossiers(`src/${racine}`).map((module) => ({
      name: `${regles.entrees} (${module})`,
      severity: 'error',
      comment: `Hors de lui-même, ${racine}/${module} s'importe par ses entrées`,
      from: { pathNot: `^src/${racine}/${module}/` },
      to: {
        path: `^src/${racine}/${module}/`,
        pathNot: [
          ...entrees.map((entree) => `^src/${racine}/${module}/${entree}`),
          ...(ENTREES_ADMISES[`${racine}/${module}`] ?? []).map((entree) => fichier(`${racine}/${module}/${entree}`))
        ]
      }
    })),
    {
      name: regles.imports,
      severity: 'error',
      comment: `${nom} n'importe que lui-même et ses outils de test ; le reste est une ligne de sa table d'imports admis`,
      from: { path: `^src/${racine}/([^/]+)/`, pathNot: cles(admis).map((module) => `^src/${racine}/${module}/`) },
      to: { pathNot: admisDansLeModule('$1', []) }
    },
    ...Object.entries(admis).map(([module, noms]) => ({
      name: `${regles.imports} (${module})`,
      severity: 'error',
      comment: `Exception : ${racine}/${module} importe en plus ${noms.join(', ')}`,
      from: { path: `^src/${racine}/${module}/` },
      to: { pathNot: admisDansLeModule(module, noms) }
    }))
  ];
};

const LIBRARIES_REGLES = zoneDeModules({
  racine: 'libraries',
  nom: 'Une library',
  regles: {
    sansMetier: 'library-sans-metier',
    entrees: 'entrees-de-la-library',
    imports: 'imports-d-une-library'
  },
  entrees: ['index[.]tsx?$', '[^/]+/index[.]tsx?$'],
  interdits: ['app', 'features', 'configuration', 'web-components'],
  table: IMPORTS_ADMIS_DES_LIBRARIES
});

const CONFIGURATION_REGLES = zoneDeModules({
  racine: 'configuration',
  nom: 'Un module de configuration',
  regles: {
    sansMetier: 'configuration-sans-metier',
    entrees: 'entrees-du-module-de-configuration',
    imports: 'imports-d-un-module-de-configuration'
  },
  entrees: ['(?:index|client|server)[.]tsx?$', '[^/]+/(?:index|client|server)[.]tsx?$'],
  interdits: ['app', 'features', 'shared', 'web-components'],
  table: IMPORTS_ADMIS_DE_LA_CONFIGURATION
});

const SHARED_REGLES = [
  {
    name: 'shared-sans-web-components',
    severity: 'error',
    comment: "Le code partagé entre features n'importe pas les web components",
    from: { path: '^src/shared/' },
    to: { path: '^src/web-components/' }
  },
  ...zoneDeFichiers({
    regle: 'imports-de-shared',
    nom: 'Le code partagé entre features',
    path: '^src/shared/',
    pathNot: [],
    socle: ['^src/shared/', ...['piqure', 'react'].map(cible), ...OUTILS_DE_TEST],
    table: IMPORTS_ADMIS_DE_SHARED
  })
];

const WEB_COMPONENTS_REGLES = [
  {
    name: 'web-components-sans-app',
    severity: 'error',
    comment: "Les web components n'importent pas les routes de Next",
    from: { path: '^src/web-components/' },
    to: { path: '^src/app/' }
  },
  {
    name: 'web-components-importes-par-personne',
    severity: 'error',
    comment: "Les web components sont un point d'entrée : seuls eux-mêmes s'importent",
    from: { pathNot: '^src/web-components/' },
    to: { path: '^src/web-components/' }
  },
  ...zoneDeFichiers({
    regle: 'imports-des-web-components',
    nom: 'Les web components',
    path: '^src/web-components/',
    pathNot: [],
    socle: [
      '^src/web-components/',
      IMPORTS_D_UN_POINT_D_ENTREE,
      `^src/features/${FEATURE_A_ALIGNER}/index[.]ts$`,
      ...[
        'react',
        '@tanstack/react-query',
        '@tanstack/react-router',
        'libraries/collectivites',
        'libraries/injection',
        'libraries/nextjs',
        'shared/injection'
      ].map(cible),
      ...OUTILS_DE_TEST
    ],
    table: IMPORTS_ADMIS_DES_WEB_COMPONENTS
  })
];

const ENV_REGLES = [
  {
    name: 'environnement-sans-rien',
    severity: 'error',
    comment: "Les fichiers d'environnement n'importent que zod",
    from: { path: '^src/env[.]' },
    to: { pathNot: cible('zod') }
  },
  {
    name: 'jumeau-du-web-component-jamais-importe',
    severity: 'error',
    comment: "Un fichier .wc est substitué à son jumeau par la construction du web component : personne ne l'importe",
    from: {},
    to: { path: '[.]wc[.](?:tsx?|css)$' }
  }
];

const CONFINEMENT_REGLES = Object.entries(CONFINEMENT).map(([paquet, lieux]) => ({
  name: `confinement (${paquet})`,
  severity: 'error',
  comment: `${paquet} n'est importé que là où sa ligne de confinement l'admet, tests et fichiers racine compris`,
  from: { pathNot: lieux },
  to: { path: cible(paquet) }
}));

const MODULES_CLIENT = readdirSync('src', { recursive: true })
  .filter((chemin) => MODULE_TYPESCRIPT.test(chemin))
  .filter((chemin) => DIRECTIVE_USE_CLIENT.test(readFileSync(`src/${chemin}`, 'utf8')));

const MODULES_SERVEUR = [
  '^src/env[.]server[.]ts$',
  '^src/libraries/email/',
  '^src/libraries/lieux-cache/',
  '^src/configuration/telemetry/.+/server[.]ts$',
  '^src/.+[.]server[.]ts$',
  'node_modules/(?:nodemailer|pino|server-only|react-email|sanitize-html)/',
  '^(?:node:)?(?:fs|path|crypto|child_process|net|tls)$'
];

const ENVIRONNEMENTS = [
  {
    name: 'client-sans-serveur',
    severity: 'error',
    comment:
      "Un module 'use client' n'atteint, même indirectement, ni l'environnement serveur, ni l'envoi de mails, ni le cache des lieux, ni les journaux",
    from: {
      path: MODULES_CLIENT.map(fichier),
      pathNot: cles(SERVEUR_ADMIS_DANS_UN_CLIENT).map(fichier)
    },
    to: { path: MODULES_SERVEUR, reachable: true }
  },
  ...exceptions('client-sans-serveur', SERVEUR_ADMIS_DANS_UN_CLIENT, (de, admis) => ({
    from: { path: fichier(de) },
    to: { path: MODULES_SERVEUR, pathNot: admis.map(cible), reachable: true }
  }))
];

const OPTIONS = {
  doNotFollow: { path: ['node_modules'] },
  tsPreCompilationDeps: true,
  tsConfig: { fileName: 'tsconfig.json' },
  enhancedResolveOptions: {
    exportsFields: ['exports'],
    conditionNames: ['import', 'require', 'node', 'default', 'types'],
    mainFields: ['module', 'main', 'types', 'typings']
  }
};

module.exports = {
  forbidden: [
    ...GLOBAL,
    ...APP,
    ...FEATURES,
    ...COUCHES_REGLES,
    ...COUCHES_ALIGNEES_REGLES,
    ...LIBRARIES_REGLES,
    ...CONFIGURATION_REGLES,
    ...SHARED_REGLES,
    ...WEB_COMPONENTS_REGLES,
    ...ENV_REGLES,
    ...CONFINEMENT_REGLES,
    ...ENVIRONNEMENTS
  ],
  options: OPTIONS
};
