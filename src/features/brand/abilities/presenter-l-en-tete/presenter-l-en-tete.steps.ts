import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type { NavbarConfig } from './action/navbar-config.key';
import { enTeteDansUneIframe, identiteDeLEnTete, retourALAccueil } from './ui/presenters/en-tete.presenter';

const etat: { configuration: NavbarConfig; identite: ReturnType<typeof identiteDeLEnTete>; retour: string } = {
  configuration: {},
  identite: identiteDeLEnTete({}),
  retour: ''
};

Given("un en-tête dont l'accueil est {string}", (accueil: string) => {
  etat.identite = identiteDeLEnTete({ homeUrl: accueil });
});

Given("l'en-tête configuré avec :", (configuration: DataTable) => {
  const { nom, logo, accueil, intégration: integration } = configuration.rowsHash();
  etat.configuration = { appName: nom, logoUrl: logo, homeUrl: accueil, integrationUrl: integration };
  etat.identite = identiteDeLEnTete(etat.configuration);
});

Given('un en-tête sans nom ni logo', () => {
  etat.identite = identiteDeLEnTete({});
});

When("je reviens à l'accueil avec les filtres {string}", (filtres: string) => {
  etat.retour = retourALAccueil(etat.identite.accueil, new URLSearchParams(filtres));
});

When("la cartographie s'affiche dans une iframe", () => {
  etat.configuration = enTeteDansUneIframe(etat.configuration);
  etat.identite = identiteDeLEnTete(etat.configuration);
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

Then("l'en-tête n'a pas de lien d'intégration", () => {
  assert.strictEqual(etat.configuration.integrationUrl, undefined);
});
