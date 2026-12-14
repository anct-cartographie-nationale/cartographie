import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { contactFormSchema } from './domain/contact-form.schema';

const etat: {
  demande: Record<string, string>;
  verdict?: { acceptee: boolean; messages: string[] };
} = { demande: {} };

Given('une demande de contact de {string}', (personne: string) => {
  const [prenom = '', nom = ''] = personne.split(' ');
  etat.demande = {
    prenom,
    nom,
    email: 'jeanne.martin@example.org',
    statut: 'Médiatrice numérique',
    pageUrl: 'https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes/rhone',
    typeDemande: 'Signaler un problème',
    description: 'La carte ne s’affiche pas.'
  };
});

Given('la demande de contact porte :', (champs: DataTable) => {
  etat.demande = { ...etat.demande, ...champs.rowsHash() };
});

When("j'envoie la demande de contact", () => {
  const { success, error } = contactFormSchema.safeParse(etat.demande);
  etat.verdict = { acceptee: success, messages: error?.issues.map(({ message }) => message) ?? [] };
});

Then('la demande de contact est acceptée', () => {
  assert.deepStrictEqual(etat.verdict, { acceptee: true, messages: [] });
});

Then('la demande de contact est refusée :', (messages: DataTable) => {
  assert.deepStrictEqual(etat.verdict, { acceptee: false, messages: messages.raw().flat() });
});
