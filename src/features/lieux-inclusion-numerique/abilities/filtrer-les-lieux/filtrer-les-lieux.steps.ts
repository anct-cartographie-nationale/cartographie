import assert from 'node:assert';
import { Given, Then, When } from '@cucumber/cucumber';
import { liste, maintenant } from '../../lieux-inclusion-numerique.cucumber';
import {
  filtresInchanges,
  listeDuParametre,
  nombreDeFiltresChoisis,
  parametreDeLaListe,
  parametresDeDisponibilite
} from './ui/presenters/filtres.presenter';

const etat: {
  adresse: string;
  parametre?: string;
  cochees: string[];
  ouvertActuellement?: string;
  inchange?: boolean;
  nombre?: number;
} = { adresse: '', cochees: [] };

When('je coche les valeurs {string}', (valeurs: string) => {
  etat.parametre = parametreDeLaListe(liste(valeurs));
});

When("j'ouvre un filtre dont l'adresse porte {string}", (parametre: string) => {
  etat.cochees = listeDuParametre(parametre);
});

Given("un filtre dont l'adresse porte {string}", (parametre: string) => {
  etat.adresse = parametre;
});

When('je coche « ouvert actuellement »', () => {
  etat.ouvertActuellement = parametresDeDisponibilite(
    { fraisACharge: [], priseRdv: [], ouvertActuellement: ['true'], ouvertLeWeekEnd: [], source: '' },
    maintenant()
  ).ouvertActuellement;
});

When('je valide les valeurs {string}', (valeurs: string) => {
  etat.inchange = filtresInchanges({ valeurs: listeDuParametre(etat.adresse) }, { valeurs: liste(valeurs) });
});

When('je compte les valeurs choisies {string} et {string}', (premier: string, second: string) => {
  etat.nombre = nombreDeFiltresChoisis({ premier: listeDuParametre(premier), second: listeDuParametre(second) });
});

Then("le filtre de l'adresse est {string}", (parametre: string) => {
  assert.strictEqual(etat.parametre, parametre);
});

Then('les valeurs cochées sont {string}', (valeurs: string) => {
  assert.deepStrictEqual(etat.cochees, liste(valeurs));
});

Then("l'adresse retient les lieux ouverts le {string}", (instant: string) => {
  assert.strictEqual(etat.ouvertActuellement, instant);
});

Then("la page n'est pas rechargée", () => {
  assert.strictEqual(etat.inchange, true);
});

Then('la page est rechargée', () => {
  assert.strictEqual(etat.inchange, false);
});

Then('{int} valeurs sont choisies', (nombre: number) => {
  assert.strictEqual(etat.nombre, nombre);
});
