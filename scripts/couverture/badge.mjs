import { readFileSync, writeFileSync } from 'node:fs';
import { makeBadge } from 'badge-maker';

const { total } = JSON.parse(readFileSync('coverage-total/coverage-summary.json', 'utf8'));

const COULEURS = [
  { seuil: 80, couleur: 'brightgreen' },
  { seuil: 60, couleur: 'yellow' },
  { seuil: 0, couleur: 'red' }
];

const { couleur } = COULEURS.find(({ seuil }) => total.lines.pct >= seuil);

writeFileSync(
  'coverage-total/rapport/badge.svg',
  makeBadge({ label: 'couverture', message: `${total.lines.pct} %`, color: couleur })
);

const MESURES = [
  ['Lignes', total.lines],
  ['Fonctions', total.functions],
  ['Branches', total.branches]
];

process.stdout.write(
  `${[
    '## Couverture des tests unitaires, d’acceptation, d’interaction et de bout en bout',
    '',
    '| Mesure | Taux | Couvertes | Total |',
    '| --- | --- | --- | --- |',
    ...MESURES.map(([titre, { pct, covered, total: nombre }]) => `| ${titre} | ${pct} % | ${covered} | ${nombre} |`)
  ].join('\n')}\n`
);
