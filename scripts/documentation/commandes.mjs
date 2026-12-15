import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const OCTETS_PAR_MO = 1_048_576;

const TAMPON_DE_SORTIE_EN_MO = 256;

export const sousDossiers = (dossier) =>
  readdirSync(dossier, { withFileTypes: true })
    .filter((entree) => entree.isDirectory())
    .map((entree) => entree.name)
    .sort();

export const disponible = (commande, option = '--version') => spawnSync(commande, [option], { stdio: 'ignore' }).status === 0;

export const sortieDe = (commande, arguments_, options = {}) => {
  const { status, stdout, stderr, error } = spawnSync(commande, arguments_, {
    encoding: 'utf8',
    maxBuffer: TAMPON_DE_SORTIE_EN_MO * OCTETS_PAR_MO,
    ...options
  });
  if (status !== 0) {
    throw new Error(`${commande} ${arguments_.join(' ')} : ${error?.message ?? stderr}`);
  }
  return stdout;
};

const AVANT_LA_BALISE_SVG = /^[\s\S]*?(?=<svg)/;

const COMMENTAIRE_XML = /<!--[\s\S]*?-->/g;

export const enSvg = (dot) =>
  sortieDe('dot', ['-Tsvg'], { input: dot })
    .replace(AVANT_LA_BALISE_SVG, '')
    .replace(COMMENTAIRE_XML, '')
    .split('\n')
    .map((ligne) => ligne.trimStart())
    .filter((ligne) => ligne !== '')
    .join('\n');
