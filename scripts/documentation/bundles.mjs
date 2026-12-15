import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { cellule, lire, page, tableau } from './markdown.mjs';

const ANALYSE = '.next/diagnostics/analyze/data/route-summaries.json';

export const bundlesDisponibles = () => existsSync(ANALYSE);

const PAQUET = /node_modules\/((?:@[^/]+\/)?[^/]+)\/(?!.*node_modules\/)/;

const DOSSIER_DE_SRC = /^\[project\]\/src\/((?:features|libraries)\/[^/]+|[^/]+)/;

const contributeur = (source) =>
  source.match(PAQUET)?.[1] ?? (source.match(DOSSIER_DE_SRC)?.[1] ? `src/${source.match(DOSSIER_DE_SRC)[1]}` : 'autre');

const EST_UN_MORCEAU_CLIENT = /"type":"part".*\[client-fs\].*\.(js|css)"/;

const morceauxClients = async () => {
  const analyse = spawn('pnpm', ['--silent', 'next', 'analyze', 'export'], { stdio: ['ignore', 'pipe', 'inherit'] });
  const fin = new Promise((resolve) => analyse.on('close', resolve));
  const morceaux = await Readable.from(createInterface({ input: analyse.stdout }))
    .filter((ligne) => EST_UN_MORCEAU_CLIENT.test(ligne))
    .map((ligne) => JSON.parse(ligne))
    .toArray();
  if ((await fin) !== 0) {
    throw new Error('next analyze export a échoué');
  }
  return [
    ...new Map(
      morceaux.map(({ route, filename, source_path, size }) => [
        `${route}|${filename}|${source_path}`,
        { route, contributeur: contributeur(source_path), taille: size }
      ])
    ).values()
  ];
};

const CONTRIBUTEURS_AFFICHES = 3;

const contributeursParRoute = (morceaux) => Object.groupBy(morceaux, ({ route }) => route);

const plusGrosContributeurs = (morceaux) =>
  Object.entries(Object.groupBy(morceaux ?? [], ({ contributeur }) => contributeur))
    .map(([nom, parts]) => ({
      nom,
      taille: parts.reduce((total, { taille }) => total + taille, 0)
    }))
    .sort((a, b) => b.taille - a.taille)
    .slice(0, CONTRIBUTEURS_AFFICHES);

const OCTETS_PAR_KO = 1024;

const enKo = (octets) => `${Math.round(octets / OCTETS_PAR_KO).toLocaleString('fr-FR')} Ko`;

export const pageDesBundles = async () => {
  const resumes = JSON.parse(lire(ANALYSE))
    .filter(({ client }) => client.size > 0)
    .sort((a, b) => b.client.compressed_size - a.client.compressed_size);
  const parRoute = contributeursParRoute(await morceauxClients());
  return {
    slug: 'architecture/bundles',
    titre: 'Bundles',
    description: 'ce que chaque page envoie au navigateur',
    contenu: page({
      titre: 'Bundles',
      frontmatter: 'tableOfContents: false',
      corps: [
        'Ce que chaque page envoie au navigateur, d’après `next analyze` au moment de la publication : poids total brut et compressé, et les trois plus gros contributeurs JavaScript et CSS (paquets npm, features et bibliothèques de la Cartographie), en taille brute. L’interface complète, avec la chaîne d’imports de chaque module, s’ouvre en local avec `pnpm next analyze`.',
        '',
        tableau(
          ['Route', 'Client compressé', 'Client brut', 'Plus gros contributeurs'],
          resumes.map(({ route, client }) => [
            cellule(route),
            enKo(client.compressed_size),
            enKo(client.size),
            plusGrosContributeurs(parRoute[route])
              .map(({ nom, taille }) => `${cellule(nom)} (${enKo(taille)})`)
              .join(', ')
          ])
        ),
        ''
      ].join('\n')
    })
  };
};
