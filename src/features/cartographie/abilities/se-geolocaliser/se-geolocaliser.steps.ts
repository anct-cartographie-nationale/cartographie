import assert from 'node:assert';
import { Before, Given, Then, When } from '@cucumber/cucumber';
import type { ResultatDeLaGeolocalisation } from './domain/ports';
import { suiteDeLaGeolocalisation } from './ui/presenters/position-partagee.presenter';

const etat: { filtres: string; suite?: ReturnType<typeof suiteDeLaGeolocalisation> } = { filtres: '' };

const seGeolocaliser = (resultat: ResultatDeLaGeolocalisation) => {
  etat.suite = suiteDeLaGeolocalisation(resultat, new URLSearchParams(etat.filtres));
};

Before(() => {
  etat.filtres = '';
});

Given('(que )je consulte les lieux avec les filtres {string}', (filtres: string) => {
  etat.filtres = filtres;
});

When('mon navigateur partage la position {float}, {float}', (latitude: number, longitude: number) => {
  seGeolocaliser({ statut: 'trouvee', latitude, longitude });
});

When('je me géolocalise avec un navigateur sans géolocalisation', () => {
  seGeolocaliser({ statut: 'non-supportee' });
});

When('je me géolocalise sans que ma position soit trouvée', () => {
  seGeolocaliser({ statut: 'introuvable' });
});

Then('la liste des lieux proches {string} reçoit le focus', (chemin: string) => {
  const { searchParams } = new URL(chemin, 'https://carto.test');
  assert.deepStrictEqual(etat.suite, { chemin, focus: `${searchParams.get('lat')},${searchParams.get('lng')}` });
});

Then('la page reste la même et affiche {string}', (message: string) => {
  assert.deepStrictEqual(etat.suite, { message });
});
