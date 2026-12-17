import assert from 'node:assert';
import { Before, type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { envoyerUnMessageValidation } from './action/envoyer-un-message.validation';
import { envoyerUnMessage } from './domain/envoyer-un-message';
import type { MessageALEquipe } from './domain/message-a-l-equipe';

const MAINTENANT = new Date('2026-06-15T10:00:00.000Z');

const etat: {
  demande: Record<string, string>;
  verdict?: { acceptee: boolean; messages: string[] };
  recus: MessageALEquipe[];
} = { demande: {}, recus: [] };

const envoyer = envoyerUnMessage({
  envoyerLeMessage: (message) => {
    etat.recus = [...etat.recus, message];
    return Promise.resolve();
  }
});

Before(() => {
  etat.recus = [];
});

Given('une demande de contact de {string}', (personne: string) => {
  const [prenom = '', nom = ''] = personne.split(' ');
  etat.demande = {
    prenom,
    nom,
    email: 'jeanne.martin@example.org',
    statut: 'Médiateur numérique',
    pageUrl: 'https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes/rhone',
    typeDemande: 'Bug',
    description: 'La carte ne s’affiche pas.'
  };
});

Given('la demande de contact porte :', (champs: DataTable) => {
  etat.demande = { ...etat.demande, ...champs.rowsHash() };
});

Given('le champ {string} de la demande de contact compte {int} caractères', (champ: string, longueur: number) => {
  etat.demande = { ...etat.demande, [champ]: 'a'.repeat(longueur) };
});

When("j'envoie la demande de contact", async () => {
  const { success, error, data } = envoyerUnMessageValidation.safeParse(etat.demande);
  etat.verdict = { acceptee: success, messages: error?.issues.map(({ message }) => message) ?? [] };
  if (data) {
    await envoyer({ demande: data, maintenant: MAINTENANT });
  }
});

Then('la demande de contact est acceptée', () => {
  assert.deepStrictEqual(etat.verdict, { acceptee: true, messages: [] });
});

Then('la demande de contact est refusée :', (messages: DataTable) => {
  assert.deepStrictEqual(etat.verdict, { acceptee: false, messages: messages.raw().flat() });
});

Then("l'équipe reçoit un message {string}, auquel elle répond à {string}", (objet: string, repondreA: string) => {
  assert.deepStrictEqual(
    etat.recus.map((message) => [message.objet, message.repondreA]),
    [[objet, repondreA]]
  );
});

Then("l'équipe ne reçoit aucun message de contact", () => {
  assert.deepStrictEqual(etat.recus, []);
});
