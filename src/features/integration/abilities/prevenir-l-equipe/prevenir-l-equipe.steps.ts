import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type { IntegrationRequest } from '../../domain/integration-request';
import { prevenirLEquipeValidation } from './action/prevenir-l-equipe.validation';
import { integrationRequestSubject } from './domain/integration-request-subject';
import { flushPending, receiveRequest, type ThrottleEntry } from './domain/integration-request-throttle';
import type { SuiviDUneDemande } from './domain/ports';
import { prevenirLEquipe } from './domain/prevenir-l-equipe';

const SITE = 'https://cartographie.societenumerique.gouv.fr/';

const CODES_INSEE = new Map([
  ['Lyon', '69123'],
  ['Villeurbanne', '69266']
]);

const etat: {
  territoire: string;
  objets: string[];
  messages: IntegrationRequest[];
  suivi?: ThrottleEntry | undefined;
  report?: string | undefined;
  envoyee?: IntegrationRequest | undefined;
  saisie?: unknown;
  refus?: string[];
} = { territoire: '', objets: [], messages: [] };

const heure = (texte: string): Date => new Date(`2026-12-14T${texte}:00Z`);

const enHeure = (instant: Date): string => instant.toISOString().slice(11, 16);

const saisie = (nom: string, sortie: string) => ({
  territoire: { type: 'commune', code: CODES_INSEE.get(nom), nom },
  vue: 'filtree',
  sortie,
  lien: SITE,
  code: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>',
  personnalisation: { titre: nom, logoUrl: '' }
});

const demande = (email: string, nom: string, sortie: string): IntegrationRequest =>
  prevenirLEquipeValidation.parse({ ...saisie(nom, sortie), email });

const boiteEnMemoire = () => {
  const suivis = new Map<string, SuiviDUneDemande>();
  etat.messages = [];
  const prevenir = prevenirLEquipe({
    envoyerLaDemande: (message) => {
      etat.messages = [...etat.messages, message.demande];
      return Promise.resolve();
    },
    programmerUnEnvoi: () => () => undefined,
    lireLeSuivi: (cle) => suivis.get(cle),
    enregistrerLeSuivi: (cle, suivi) => {
      suivis.set(cle, suivi);
    }
  });
  return (requete: IntegrationRequest) => prevenir({ demande: requete, maintenant: heure('10:00') });
};

const recevoir = (requete: IntegrationRequest, instant: string) => {
  const decision = receiveRequest(etat.suivi, requete, heure(instant));
  etat.suivi = decision.entry;
  etat.report = decision.dispatch === 'later' ? enHeure(decision.at) : undefined;
};

When('une intégration de {string} est demandée sous les formes :', (nom: string, sorties: DataTable) => {
  etat.objets = sorties
    .raw()
    .flat()
    .map((sortie) => integrationRequestSubject(demande('jeanne@example.org', nom, sortie)));
});

Then('les objets des messages sont :', (objets: DataTable) => {
  assert.deepStrictEqual(etat.objets, objets.raw().flat());
});

Given("une demande d'intégration sans adresse e-mail", () => {
  etat.saisie = saisie('Lyon', 'web-component');
});

Given("une demande d'intégration de {string}", (email: string) => {
  etat.saisie = { ...saisie('Lyon', 'web-component'), email };
});

Given('le titre du web component compte {int} caractères', (longueur: number) => {
  etat.saisie = {
    ...saisie('Lyon', 'web-component'),
    email: 'jeanne@example.org',
    personnalisation: { titre: 'a'.repeat(longueur), logoUrl: '' }
  };
});

When("la demande d'intégration est envoyée", () => {
  etat.refus = prevenirLEquipeValidation.safeParse(etat.saisie).error?.issues.map(({ message }) => message) ?? [];
});

Then("la demande d'intégration est refusée : {string}", (message: string) => {
  assert.deepStrictEqual(etat.refus, [message]);
});

Then("la demande d'intégration est acceptée", () => {
  assert.deepStrictEqual(etat.refus, []);
});

When(
  "{string} demande deux fois l'intégration de {string} sous forme de {string}",
  async (email: string, nom: string, sortie: string) => {
    const envoyer = boiteEnMemoire();
    await envoyer(demande(email, nom, sortie));
    await envoyer(demande(email, nom, sortie));
  }
);

When(
  "{string} demande l'intégration de {string} puis de {string} sous forme de {string}",
  async (email: string, premier: string, second: string, sortie: string) => {
    const envoyer = boiteEnMemoire();
    await envoyer(demande(email, premier, sortie));
    await envoyer(demande(email, second, sortie));
  }
);

Then(/^l'équipe reçoit (\d+) messages?$/, (nombre: string) => {
  assert.strictEqual(etat.messages.length, Number(nombre));
});

Given(
  "{string} a demandé l'intégration de {string} sous forme de {string} à {int}:{int}",
  (email: string, nom: string, sortie: string, heures: number, minutes: number) => {
    etat.suivi = undefined;
    etat.territoire = nom;
    etat.envoyee = undefined;
    recevoir(demande(email, nom, sortie), `${heures}:${String(minutes).padStart(2, '0')}`);
  }
);

When('elle la redemande sous forme de {string} à {int}:{int}', (sortie: string, heures: number, minutes: number) => {
  recevoir(demande('jeanne@example.org', etat.territoire, sortie), `${heures}:${String(minutes).padStart(2, '0')}`);
});

Then("l'envoi est reporté à {int}:{int}", (heures: number, minutes: number) => {
  assert.strictEqual(etat.report, `${heures}:${String(minutes).padStart(2, '0')}`);
});

Then("aucun nouvel envoi n'est prévu", () => {
  assert.strictEqual(etat.report, undefined);
});

When("l'heure de {int}:{int} arrive", (heures: number, minutes: number) => {
  assert.ok(etat.suivi, 'Aucune demande reçue');
  const { entry, request } = flushPending(etat.suivi, heure(`${heures}:${String(minutes).padStart(2, '0')}`));
  etat.suivi = entry;
  etat.envoyee = request;
});

Then("l'équipe est prévenue de la demande sous forme de {string}", (sortie: string) => {
  assert.strictEqual(etat.envoyee?.sortie, sortie);
});

Then("l'équipe n'est prévenue d'aucune nouvelle demande", () => {
  assert.strictEqual(etat.envoyee, undefined);
});
