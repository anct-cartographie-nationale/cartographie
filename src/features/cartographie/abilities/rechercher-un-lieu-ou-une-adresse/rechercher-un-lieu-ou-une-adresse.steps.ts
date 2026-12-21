import assert from 'node:assert';
import { Before, type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { fail, succeed } from 'effect/Effect';
import { inject, provide } from '@/libraries/injection';
import { SEARCH_SOURCES } from './action/search-sources.key';
import { nomDeLAdresse } from './ui/presenters/nom-de-l-adresse.presenter';
import { destinationDeLAdresse, hrefApresEffacement } from './ui/presenters/search-address.presenter';
import { suggestionsDAdresses } from './ui/presenters/suggestions-d-adresses.presenter';

type Proposition = Parameters<typeof destinationDeLAdresse>[0];

type Suggestions = Awaited<ReturnType<ReturnType<typeof suggestionsDAdresses>>>;

const EN_PANNE = 'en panne';

const etat: {
  signalements: string[];
  recherches: string[];
  suggestions?: Suggestions;
  proposition: Proposition;
  filtres: string;
  destination?: ReturnType<typeof destinationDeLAdresse>;
} = { signalements: [], recherches: [], proposition: { label: '', citycode: '' }, filtres: '' };

const chercher = suggestionsDAdresses(
  () => inject(SEARCH_SOURCES)(),
  (source) => etat.signalements.push(source)
);

const adresseNommee = (nom: string) => ({
  id: nom,
  label: nom,
  city: '',
  citycode: '',
  postcode: '',
  street: ''
});

Before(() => {
  etat.recherches = [];
  etat.signalements = [];
  etat.filtres = '';
});

Given('les sources de propositions :', (sources: DataTable) => {
  const sourcesDePropositions = sources.hashes().map(({ source = '', propositions = '' }) => ({
    name: source,
    search: (saisie: string) => {
      etat.recherches.push(saisie);
      return propositions === EN_PANNE ? fail(new Error(EN_PANNE)) : succeed([adresseNommee(propositions)]);
    }
  }));
  provide(SEARCH_SOURCES, () => Promise.resolve(sourcesDePropositions));
});

When('je saisis {string}', async (saisie: string) => {
  etat.suggestions = await chercher(saisie);
});

When(
  'je saisis sans pause {string}, puis {string}, puis {string}',
  async (premiere: string, deuxieme: string, derniere: string) => {
    await Promise.all([premiere, deuxieme, derniere].map(chercher));
  }
);

Then('les propositions sont {string}', (noms: string) => {
  assert.strictEqual(etat.suggestions?.items.map(nomDeLAdresse).join(', '), noms);
});

Then("les sources n'ont reçu que la recherche {string}", (recherche: string) => {
  assert.deepStrictEqual(etat.recherches, [recherche]);
});

Then("la recherche signale l'indisponibilité de {string}", (source: string) => {
  assert.deepStrictEqual(etat.suggestions?.unavailable, [source]);
});

Then("l'équipe est prévenue de la panne de {string}, sans le texte cherché", (source: string) => {
  assert.deepStrictEqual(etat.signalements, [source]);
});

Given(
  'la proposition {string} du lieu {string}, en {float}, {float}',
  (label: string, lieuId: string, latitude: number, longitude: number) => {
    etat.proposition = { label, lieuId, citycode: '18033', x: latitude, y: longitude };
  }
);

Given('la proposition {string} du lieu {string}, sans position', (label: string, lieuId: string) => {
  etat.proposition = { label, lieuId, citycode: '18033' };
});

Given(
  'la proposition {string} de la commune {string}, en {float}, {float}',
  (label: string, citycode: string, latitude: number, longitude: number) => {
    etat.proposition = { label, citycode, x: latitude, y: longitude };
  }
);

Given('les filtres de la recherche {string}', (filtres: string) => {
  etat.filtres = filtres;
});

When('je la choisis', () => {
  etat.destination = destinationDeLAdresse(etat.proposition, new URLSearchParams(etat.filtres));
});

When("j'efface la recherche de la commune {string} depuis {string}", (commune: string, page: string) => {
  const chemin = hrefApresEffacement(page, commune, new URLSearchParams(etat.filtres));
  etat.destination = chemin === undefined ? undefined : { chemin };
});

Then("la page {string} s'ouvre", (chemin: string) => {
  assert.strictEqual(etat.destination?.chemin, chemin);
});

Then('je reste sur la page', () => {
  assert.strictEqual(etat.destination, undefined);
});

Then('la carte se recentre sur {float}, {float}', (latitude: number, longitude: number) => {
  assert.deepStrictEqual(etat.destination?.recentrage?.centre, [longitude, latitude]);
});

Then('la carte ne se recentre pas', () => {
  assert.strictEqual(etat.destination?.recentrage, undefined);
});

Then('la liste autour de {float}, {float} reçoit le focus', (latitude: number, longitude: number) => {
  assert.strictEqual(etat.destination?.focus, `${latitude},${longitude}`);
});
