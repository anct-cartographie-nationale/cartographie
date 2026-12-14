import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

export const sousDossiers = (dossier) =>
  readdirSync(dossier, { withFileTypes: true })
    .filter((entree) => entree.isDirectory())
    .map((entree) => entree.name)
    .sort();

export const disponible = (commande, option = '--version') => spawnSync(commande, [option], { stdio: 'ignore' }).status === 0;

export const sortieDe = (commande, arguments_, options = {}) => {
  const { status, stdout, stderr, error } = spawnSync(commande, arguments_, {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    ...options
  });
  if (status !== 0) {
    throw new Error(`${commande} ${arguments_.join(' ')} : ${error?.message ?? stderr}`);
  }
  return stdout;
};

export const enSvg = (dot) =>
  sortieDe('dot', ['-Tsvg'], { input: dot })
    .replace(/^[\s\S]*?(?=<svg)/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .map((ligne) => ligne.trimStart())
    .filter((ligne) => ligne !== '')
    .join('\n');
