import { execFile, spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { promisify } from 'node:util';
import { bundlesDisponibles, pageDesBundles } from './bundles.mjs';
import { enSvg, sortieDe, sousDossiers } from './commandes.mjs';
import { infrastructureDisponible, pageDeLInfrastructure } from './infrastructure.mjs';
import { cellule, page, pageDuDepot, tableau, url } from './markdown.mjs';

const OCTETS_PAR_MO = 1_048_576;

const TAMPON_DE_SORTIE_EN_MO = 256;

const CONTENU = 'docs/site/src/content/docs';
const ANNEXES = 'docs/site/annexes';
const FEATURES = 'src/features';
const COUCHES = '^src/features/[^/]+/abilities/[^/]+/[^/]+/|^src/features/[^/]+/[^/]+/';

const guides = [
  { source: 'docs/integration-url.md', slug: 'guides/integration-url' },
  { source: 'docs/integration-web-component.md', slug: 'guides/integration-web-component' },
  { source: 'docs/codes-territoires.md', slug: 'guides/codes-territoires' },
  { source: 'docs/observabilité.md', slug: 'exploitation/observabilite' }
];

const EXTENSION_MARKDOWN = /\.md$/;

const decisions = readdirSync('docs/decisions')
  .filter((fichier) => fichier.endsWith('.md') && fichier !== 'adr-template.md')
  .sort()
  .map((fichier) => ({
    source: `docs/decisions/${fichier}`,
    slug: fichier === 'README.md' ? 'decisions' : `decisions/${fichier.replace(EXTENSION_MARKDOWN, '')}`
  }));

const features = sousDossiers(FEATURES);

const abilitiesDe = (feature) =>
  existsSync(`${FEATURES}/${feature}/abilities`) ? sousDossiers(`${FEATURES}/${feature}/abilities`) : [];

const specificationsDe = (feature) =>
  abilitiesDe(feature)
    .map((ability) => ({
      source: `${FEATURES}/${feature}/abilities/${ability}/${ability}.ability.md`,
      slug: `specifications/${feature}/${ability}`,
      titreParDefaut: ability
    }))
    .filter(({ source }) => existsSync(source));

const specifications = features.flatMap(specificationsDe);

const pagesDuDepot = [...guides, ...decisions, ...specifications];

const slugs = new Map(pagesDuDepot.map(({ source, slug }) => [source, slug]));

const liste = (pages) =>
  pages.map(({ slug, titre, description }) => `- [${titre}](${url(slug)})${description ? ` : ${description}.` : ''}`);

const pageDesSpecifications = () => ({
  slug: 'specifications',
  contenu: page({
    titre: 'Spécifications exécutables',
    corps: [
      'Chaque ability est décrite en Gherkin ; ses scénarios sont joués par Cucumber : ces spécifications font foi.',
      '',
      ...liste(specifications.map(({ slug }) => ({ slug, titre: slug.replace('specifications/', '') }))),
      ''
    ].join('\n')
  })
});

const depcruise = async (arguments_) =>
  (
    await promisify(execFile)('node_modules/.bin/depcruise', arguments_, {
      encoding: 'utf8',
      maxBuffer: TAMPON_DE_SORTIE_EN_MO * OCTETS_PAR_MO
    })
  ).stdout;

const grapheDesImports = async (feature) =>
  enSvg(await depcruise(['src', '--include-only', `^src/features/${feature}/`, '--collapse', COUCHES, '--output-type', 'dot']));

const pageDeLaFeature = async (feature) => ({
  slug: `architecture/features/${feature}`,
  contenu: page({
    titre: feature,
    frontmatter: 'tableOfContents: false',
    corps: [
      'Imports entre les couches de la feature, regroupés par couche de la feature et de chacune de ses abilities.',
      '',
      ...(specificationsDe(feature).length > 0
        ? [
            'Spécifications :',
            '',
            ...liste(specificationsDe(feature).map(({ slug, titreParDefaut }) => ({ slug, titre: titreParDefaut }))),
            ''
          ]
        : []),
      '<div class="graphe">',
      await grapheDesImports(feature),
      '</div>',
      ''
    ].join('\n')
  })
});

const licencesDeProduction = () => JSON.parse(sortieDe('pnpm', ['--silent', 'licenses', 'list', '--prod', '--json']));

const pageDesLicences = () => ({
  slug: 'architecture/licences',
  titre: 'Licences des dépendances',
  description: 'les licences des paquets de production',
  contenu: page({
    titre: 'Licences des dépendances',
    frontmatter: 'tableOfContents: false',
    corps: [
      'Licences des paquets installés en production, déclarées par chacun dans son `package.json`, regroupées par licence.',
      '',
      tableau(
        ['Licence', 'Paquets', 'Liste'],
        Object.entries(licencesDeProduction())
          .sort(([, a], [, b]) => b.length - a.length)
          .map(([licence, paquets]) => [
            cellule(licence),
            String(paquets.length),
            paquets
              .map(({ name }) => cellule(name))
              .sort()
              .join(', ')
          ])
      ),
      ''
    ].join('\n')
  })
});

const pagesDAnnexe = [
  pageDesLicences(),
  ...(infrastructureDisponible() ? [await pageDeLInfrastructure()] : []),
  ...(bundlesDisponibles() ? [await pageDesBundles()] : [])
];

const pageDeLArchitecture = () => ({
  slug: 'architecture',
  contenu: page({
    titre: 'Architecture',
    corps: [
      `Les features et leurs règles d'imports sont décrites dans les [décisions](${url('decisions')}), et vérifiées par dependency-cruiser à chaque PR.`,
      '',
      `- [Rapport des imports](${url('annexes/imports')}index.html) : les imports signalés au moment de la publication.`,
      ...liste(pagesDAnnexe),
      '',
      '## Graphes par feature',
      '',
      ...liste(features.map((feature) => ({ slug: `architecture/features/${feature}`, titre: feature }))),
      ''
    ].join('\n')
  })
});

const RAPPORTS = [
  { nom: 'Imports', dossier: 'imports', description: 'Rapport HTML de dependency-cruiser', source: null },
  {
    nom: 'Couverture',
    dossier: 'couverture',
    description:
      'Couverture réunie des tests unitaires, des spécifications, des interactions et des parcours de bout en bout, fichier par fichier',
    source: 'coverage-total/rapport'
  },
  {
    nom: 'Storybook',
    dossier: 'storybook',
    description: 'Les composants de l’interface et leurs états',
    source: 'storybook-static'
  },
  {
    nom: 'Stories',
    dossier: 'stories',
    description: 'Exécution des stories : rendu, accessibilité et captures',
    source: 'rapport-stories'
  }
];

const rapports = RAPPORTS.filter(({ source }) => source === null || existsSync(`${source}/index.html`));

const pageDesRapports = () => ({
  slug: 'rapports',
  contenu: page({
    titre: 'Rapports',
    corps: [
      'Rapports produits par l’outillage du dépôt lors de la publication.',
      '',
      ...rapports.map(
        ({ nom, dossier, description }) => `- [${nom}](${url(`annexes/${dossier}`)}index.html) : ${description}.`
      ),
      ''
    ].join('\n')
  })
});

const action = (texte, slug, variante) => [`    - text: "${texte}"`, `      link: "${url(slug)}"`, `      ${variante}`];

const pageDAccueil = () => ({
  slug: 'index',
  contenu: [
    '---',
    'title: "Cartographie nationale des lieux d’inclusion numérique"',
    'description: "Documentation générée du dépôt"',
    'template: splash',
    'hero:',
    '  tagline: "Guides d’intégration, API publique, décisions, spécifications exécutables, architecture et rapports, générés à chaque fusion sur main."',
    '  actions:',
    ...action('Intégrer la carte', 'guides/integration-url', 'icon: right-arrow'),
    ...action('API publique', 'api', 'variant: minimal'),
    ...action('Décisions', 'decisions', 'variant: minimal'),
    ...(specifications.length > 0 ? action('Spécifications', 'specifications', 'variant: minimal') : []),
    ...action('Architecture', 'architecture', 'variant: minimal'),
    ...action('Rapports', 'rapports', 'variant: minimal'),
    '---',
    ''
  ].join('\n')
});

const INDEX = ['decisions', 'architecture', 'specifications'];

const ecrirePage = async ({ slug, contenu }) => {
  const fichier = `${CONTENU}/${INDEX.includes(slug) ? `${slug}/index` : slug}.md`;
  await mkdir(dirname(fichier), { recursive: true });
  await writeFile(fichier, contenu);
};

const rapportDesImports = () =>
  spawnSync('node_modules/.bin/depcruise', ['src', '--output-type', 'err-html'], {
    encoding: 'utf8',
    maxBuffer: TAMPON_DE_SORTIE_EN_MO * OCTETS_PAR_MO
  }).stdout;

await Promise.all([rm(CONTENU, { recursive: true, force: true }), rm(ANNEXES, { recursive: true, force: true })]);

await mkdir(`${ANNEXES}/imports`, { recursive: true });

await cp('docs/content.config.mjs', 'docs/site/src/content.config.mjs');

const pages = [
  pageDAccueil(),
  ...pagesDuDepot.map(pageDuDepot(slugs)),
  ...(specifications.length > 0 ? [pageDesSpecifications()] : []),
  pageDeLArchitecture(),
  ...pagesDAnnexe,
  ...(await Promise.all(features.map(pageDeLaFeature))),
  pageDesRapports()
];

await Promise.all([
  ...pages.map(ecrirePage),
  writeFile(`${ANNEXES}/imports/index.html`, rapportDesImports()),
  ...rapports
    .filter(({ source }) => source !== null)
    .map(({ source, dossier }) => cp(source, `${ANNEXES}/${dossier}`, { recursive: true }))
]);

process.stdout.write(`${pages.length} pages, rapports : ${rapports.map(({ nom }) => nom).join(', ')}\n`);
