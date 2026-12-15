import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { identiteDeLEnTete, retourALAccueil } from './ui/presenters/en-tete.presenter';

const etat: { identite: ReturnType<typeof identiteDeLEnTete>; retour: string } = {
  identite: identiteDeLEnTete({}),
  retour: ''
};

Given("un en-tête dont l'accueil est {string}", (accueil: string) => {
  etat.identite = identiteDeLEnTete({ homeUrl: accueil });
});

Given("l'en-tête configuré avec :", (configuration: DataTable) => {
  const { nom, logo, accueil } = configuration.rowsHash();
  etat.identite = identiteDeLEnTete({ appName: nom, logoUrl: logo, homeUrl: accueil });
});

Given('un en-tête sans nom ni logo', () => {
  etat.identite = identiteDeLEnTete({});
});

When("je reviens à l'accueil avec les filtres {string}", (filtres: string) => {
  etat.retour = retourALAccueil(etat.identite.accueil, new URLSearchParams(filtres));
});

When("je reviens à l'accueil sans filtre", () => {
  etat.retour = retourALAccueil(etat.identite.accueil, new URLSearchParams());
});

Then("l'accueil s'ouvre à l'adresse {string}", (adresse: string) => {
  assert.strictEqual(etat.retour, adresse);
});

Then("l'en-tête présente :", (attendu: DataTable) => {
  const { nom, logo, accueil } = etat.identite;
  assert.deepStrictEqual({ nom, logo, accueil }, { ...attendu.rowsHash() });
});

Then("l'en-tête n'affiche aucune marque", () => {
  assert.strictEqual(etat.identite.affichee, false);
});
