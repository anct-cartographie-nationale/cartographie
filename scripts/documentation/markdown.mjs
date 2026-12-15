import { readFileSync } from 'node:fs';
import { dirname, posix } from 'node:path';

const DEPOT = 'https://github.com/anct-cartographie-nationale/cartographie/blob/main/';
const BASE = process.env.BASE ?? '';

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/;
const PREMIER_TITRE = /^# (.+)\n?/m;
const LIEN = /\]\((?!https?:|mailto:|#)([^)\s]+)\)/g;
const DEFINITION_DE_LIEN = /^(\[[^\]]+\]:[ \t]*)(?!https?:|mailto:|#)(\S+)/gm;

export const lire = (chemin) => readFileSync(chemin, 'utf8');

export const url = (slug) => `${BASE}/${slug}/`;

export const page = ({ titre, frontmatter = null, corps }) =>
  `---\n${[`title: ${JSON.stringify(titre)}`, frontmatter].filter(Boolean).join('\n')}\n---\n\n${corps.trimStart()}`;

export const cellule = (valeur) => `\`${valeur.replaceAll('|', '\\|')}\``;

export const tableau = (titres, lignes) =>
  [titres, titres.map(() => '---'), ...lignes].map((ligne) => `| ${ligne.join(' | ')} |`).join('\n');

const decouper = (texte) => {
  const frontmatter = texte.match(FRONTMATTER);
  const corps = frontmatter ? texte.slice(frontmatter[0].length) : texte;
  const titre = corps.match(PREMIER_TITRE);
  return {
    frontmatter: frontmatter ? frontmatter[1] : null,
    titre: titre ? titre[1].trim() : null,
    corps: titre ? corps.replace(PREMIER_TITRE, '') : corps
  };
};

const resoudre = ({ cible, source, slugs }) => {
  const [chemin, ancre] = cible.split('#');
  const resolu = posix.normalize(posix.join(dirname(source), decodeURI(chemin)));
  const suffixe = ancre ? `#${ancre}` : '';
  return slugs.has(resolu) ? `${url(slugs.get(resolu))}${suffixe}` : `${DEPOT}${resolu}${suffixe}`;
};

const reecrireLesLiens = ({ corps, source, slugs }) =>
  corps
    .replace(LIEN, (_, cible) => `](${resoudre({ cible, source, slugs })})`)
    .replace(DEFINITION_DE_LIEN, (_, debut, cible) => `${debut}${resoudre({ cible, source, slugs })}`);

const PREFIXE_GHERKIN = /^Fonctionnalité\s*:\s*/;

const sansPrefixeGherkin = (titre) => titre.replace(PREFIXE_GHERKIN, '');

export const pageDuDepot =
  (slugs) =>
  ({ source, slug, titreParDefaut }) => {
    const { frontmatter, titre, corps } = decouper(lire(source));
    return {
      slug,
      contenu: page({
        titre: sansPrefixeGherkin(titre ?? titreParDefaut ?? slug),
        frontmatter,
        corps: reecrireLesLiens({ corps, source, slugs })
      })
    };
  };
