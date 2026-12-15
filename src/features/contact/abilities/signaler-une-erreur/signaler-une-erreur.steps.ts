import assert from 'node:assert';
import { Before, type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { signalerUneErreurValidation } from './action/signaler-une-erreur.validation';
import { coopLieuUrl, monInclusionNumeriqueLieuUrl } from './domain/lieu-edit-links';
import type { SignalementALEquipe } from './domain/signalement-a-l-equipe';
import { signalerUneErreur } from './domain/signaler-une-erreur';

type Signalement = {
  lieuNom: string;
  lieuUrl: string;
  informations: string[];
  precision: string;
  email: string;
};

const etat: {
  signalement?: Signalement;
  verdict?: { accepte: boolean; messages: string[] };
  liens: { outil: string; lien: string }[];
  recus: SignalementALEquipe[];
} = { liens: [], recus: [] };

const signaler = signalerUneErreur({
  envoyerLeSignalement: (message) => {
    etat.recus = [...etat.recus, message];
    return Promise.resolve();
  }
});

Before(() => {
  etat.recus = [];
});

const signalement = (): Signalement => {
  assert.ok(etat.signalement, 'Aucun signalement');
  return etat.signalement;
};

const completer = (complement: Partial<Signalement>) => {
  etat.signalement = { ...signalement(), ...complement };
};

const informations = (valeur: string): string[] =>
  valeur
    .split(',')
    .map((information) => information.trim())
    .filter((information) => information !== '');

When('je choisis de corriger le lieu {string}', (lieuId: string) => {
  etat.liens = [
    { outil: 'La Coop', lien: coopLieuUrl(lieuId) },
    { outil: 'Mon Inclusion Numérique', lien: monInclusionNumeriqueLieuUrl(lieuId) }
  ];
});

Given('un signalement sur le lieu {string}', (lieuNom: string) => {
  etat.signalement = {
    lieuNom,
    lieuUrl: 'https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes/isere/lieux/6403',
    informations: ['Adresse'],
    precision: '',
    email: ''
  };
});

Given('les informations inexactes signalées sont {string}', (valeur: string) => {
  completer({ informations: informations(valeur) });
});

Given("l'e-mail de la personne est {string}", (email: string) => {
  completer({ email });
});

Given('une précision de {int} caractères', (longueur: number) => {
  completer({ precision: 'a'.repeat(longueur) });
});

Given('le lien du lieu signalé est {string}', (lieuUrl: string) => {
  completer({ lieuUrl });
});

When("j'envoie le signalement", async () => {
  const { success, error, data } = signalerUneErreurValidation.safeParse(signalement());
  etat.verdict = { accepte: success, messages: error?.issues.map(({ message }) => message) ?? [] };
  if (data) {
    await signaler({ signalement: data });
  }
});

Then('les liens de correction sont :', (liens: DataTable) => {
  assert.deepStrictEqual(etat.liens, liens.hashes());
});

Then('le signalement est accepté', () => {
  assert.deepStrictEqual(etat.verdict, { accepte: true, messages: [] });
});

Then('le signalement est refusé', () => {
  assert.strictEqual(etat.verdict?.accepte, false);
});

Then('le signalement est refusé : {string}', (message: string) => {
  assert.deepStrictEqual(etat.verdict, { accepte: false, messages: [message] });
});

Then("l'équipe reçoit un signalement {string}, auquel elle répond à {string}", (objet: string, repondreA: string) => {
  assert.deepStrictEqual(
    etat.recus.map((message) => [message.objet, message.repondreA]),
    [[objet, repondreA]]
  );
});

Then("l'équipe reçoit un signalement {string}, auquel elle ne peut pas répondre", (objet: string) => {
  assert.deepStrictEqual(
    etat.recus.map((message) => [message.objet, message.repondreA]),
    [[objet, undefined]]
  );
});
