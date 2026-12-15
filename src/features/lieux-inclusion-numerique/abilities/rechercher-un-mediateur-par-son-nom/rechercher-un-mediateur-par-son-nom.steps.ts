import assert from 'node:assert';
import { Given, Then, When } from '@cucumber/cucumber';
import type { MediateursRouteResponse } from '@/libraries/inclusion-numerique-api/routes/mediateurs';
import { searchMediateursByNameFrom } from './implementations/dataspace/search-mediateurs-by-name.query';

const etat: { connus: MediateursRouteResponse; nomsRecus: string[]; proposes: MediateursRouteResponse } = {
  connus: [],
  nomsRecus: [],
  proposes: []
};

const rechercher = searchMediateursByNameFrom((_, { filter: { name } }) => {
  etat.nomsRecus = [...etat.nomsRecus, name];
  return Promise.resolve([etat.connus, new Headers()]);
});

Given("(que )l'API connaît la médiatrice {string}, qui exerce à {string}", (personne: string, lieu: string) => {
  const [prenom = '', nom = ''] = personne.split(' ');
  etat.nomsRecus = [];
  etat.connus = [
    {
      prenom,
      nom,
      lieux: [
        { id: 'lieu-1', nom: lieu, pivot: '', adresse: '', commune: 'Bourges', code_insee: '18033', code_postal: '18000' }
      ]
    }
  ];
});

When('je recherche les médiateurs nommés {string}', async (nom: string) => {
  etat.proposes = await rechercher(nom);
});

Then("l'API a reçu le nom {string}", (nom: string) => {
  assert.deepStrictEqual(etat.nomsRecus, [nom]);
});

Then('la recherche de médiateurs propose {string}, à {string}', (personne: string, lieu: string) => {
  assert.deepStrictEqual(
    etat.proposes.map(({ prenom, nom, lieux }) => [`${prenom} ${nom}`, ...lieux.map((exerce) => exerce.nom)]),
    [[personne, lieu]]
  );
});
