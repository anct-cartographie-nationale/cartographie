import { readdirSync } from 'node:fs';
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { disponible, enSvg, sortieDe } from './commandes.mjs';
import { page } from './markdown.mjs';

const INFRASTRUCTURE = 'infrastructure';

const DECLARATION_OPENTOFU = /\.tf$|^\.terraform\.lock\.hcl$/;

const estDeclaration = (fichier) => DECLARATION_OPENTOFU.test(fichier);

export const infrastructureDisponible = () =>
  readdirSync(INFRASTRUCTURE).some((fichier) => fichier.endsWith('.tf')) &&
  disponible('tofu', 'version') &&
  disponible('terraform-docs');

const RESSOURCE = /^(data\.)?(scaleway|random)_/;

const grapheBrutDeLInfrastructure = async () => {
  const copie = await mkdtemp(join(tmpdir(), 'infrastructure-'));
  await Promise.all(
    readdirSync(INFRASTRUCTURE)
      .filter(estDeclaration)
      .map((fichier) => cp(join(INFRASTRUCTURE, fichier), join(copie, fichier)))
  );
  await writeFile(join(copie, 'backend_override.tf'), 'terraform {\n  backend "local" {}\n}\n');
  sortieDe('tofu', ['init', '-input=false', '-no-color'], { cwd: copie });
  const graphe = sortieDe('tofu', ['graph'], { cwd: copie });
  await rm(copie, { recursive: true, force: true });
  return graphe;
};

const NOEUD = /^\s*"((?:[^"\\]|\\.)*)" \[label = "((?:[^"\\]|\\.)*)"/gm;

const ARETE = /^\s*"((?:[^"\\]|\\.)*)" -> "((?:[^"\\]|\\.)*)"/gm;

const ressourcesAtteintes = (successeurs, libelles, depart) => {
  const parcourir = (aVisiter, vus, atteintes) => {
    const [noeud, ...reste] = aVisiter;
    if (noeud === undefined) {
      return atteintes;
    }
    const suivants = (successeurs.get(noeud) ?? []).filter((suivant) => !(vus.has(suivant) || suivant.includes('provider[')));
    const nouveauxVus = new Set([...vus, ...suivants]);
    const ressources = suivants.filter((suivant) => RESSOURCE.test(libelles.get(suivant) ?? ''));
    const intermediaires = suivants.filter((suivant) => !RESSOURCE.test(libelles.get(suivant) ?? ''));
    return parcourir([...reste, ...intermediaires], nouveauxVus, [...atteintes, ...ressources]);
  };
  return parcourir([depart], new Set([depart]), []);
};

const grapheDesRessources = (dot) => {
  const libelles = new Map([...dot.matchAll(NOEUD)].map(([, noeud, libelle]) => [noeud, libelle]));
  const successeurs = new Map(
    [...Map.groupBy(dot.matchAll(ARETE), ([, depuis]) => depuis)].map(([depuis, aretes]) => [
      depuis,
      aretes.map(([, , vers]) => vers)
    ])
  );
  const ressources = [...libelles.keys()].filter((noeud) => RESSOURCE.test(libelles.get(noeud)));
  return [
    'digraph {',
    '  node [shape=box, style="rounded,filled", fontname="sans-serif"]',
    ...ressources.map(
      (noeud) => `  "${libelles.get(noeud)}" [fillcolor="${libelles.get(noeud).startsWith('data.') ? '#cbd5e1' : '#e0e7ff'}"]`
    ),
    ...ressources.flatMap((noeud) =>
      ressourcesAtteintes(successeurs, libelles, noeud).map(
        (atteinte) => `  "${libelles.get(noeud)}" -> "${libelles.get(atteinte)}"`
      )
    ),
    '}'
  ].join('\n');
};

const tablesDeLInfrastructure = () => sortieDe('terraform-docs', ['markdown', 'table', '--anchor=false', INFRASTRUCTURE]);

export const pageDeLInfrastructure = async () => ({
  slug: 'architecture/infrastructure',
  titre: 'Infrastructure',
  description: 'les ressources Scaleway déclarées en OpenTofu',
  contenu: page({
    titre: 'Infrastructure',
    frontmatter: 'tableOfContents: false',
    corps: [
      'Ressources Scaleway déclarées en OpenTofu. Une flèche va d’une ressource à celle dont elle dépend ; en gris, les ressources existantes lues sans être gérées ici.',
      '',
      '<div class="graphe">',
      enSvg(grapheDesRessources(await grapheBrutDeLInfrastructure())),
      '</div>',
      '',
      tablesDeLInfrastructure()
    ].join('\n')
  })
});
