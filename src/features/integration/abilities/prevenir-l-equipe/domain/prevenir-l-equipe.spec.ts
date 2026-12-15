import { describe, expect, it } from 'vitest';
import type { IntegrationRequest } from '../../../domain/integration-request';
import type { SuivisDesDemandes } from './ports';
import { prevenirLEquipe } from './prevenir-l-equipe';

const MINUTE = 60 * 1000;

const request: IntegrationRequest = {
  email: 'marie@example.fr',
  territoire: { type: 'departement', code: '29', nom: 'Finistère' },
  vue: 'filtree',
  sortie: 'lien',
  lien: 'https://carto.test/bretagne/finistere'
};

const qrCode: IntegrationRequest = { ...request, sortie: 'qr-code' };

const iframe: IntegrationRequest = { ...request, sortie: 'iframe', code: '<iframe></iframe>' };

const boiteEnMemoire = () => {
  const envoyes: IntegrationRequest[] = [];
  const instant = { courant: 0 };
  const taches = new Map<number, { envoi: () => Promise<void>; delai: number }>();
  const suivis: SuivisDesDemandes = new Map();
  const prevenir = prevenirLEquipe({
    envoyerLaDemande: (message) => {
      envoyes.push(message);
      return Promise.resolve();
    },
    programmerUnEnvoi: (envoi, delai) => {
      const id = taches.size;
      taches.set(id, { envoi, delai });
      return () => taches.delete(id);
    },
    lireLHeure: () => instant.courant,
    suivis
  });

  return {
    envoyes,
    delais: () => Array.from(taches.values(), ({ delai }) => delai),
    oublier: () => suivis.clear(),
    demander: async (demande: IntegrationRequest, minutes: number) => {
      instant.courant = minutes * MINUTE;
      await prevenir(demande);
    },
    finDeLHeure: async () => {
      instant.courant = 60 * MINUTE;
      await Promise.all(Array.from(taches.values(), ({ envoi }) => envoi()));
    }
  };
};

describe('prévenir l’équipe', () => {
  it('should send the first request at once', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);

    expect(boite.envoyes).toStrictEqual([request]);
  });

  it('should send a repeated request only once', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(request, 20);

    expect(boite.envoyes).toStrictEqual([request]);
  });

  it('should not send a changed request before the end of the hour', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 20);

    expect(boite.envoyes).toStrictEqual([request]);
  });

  it('should hold a changed request until one hour after the sent one', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 20);

    expect(boite.delais()).toStrictEqual([40 * MINUTE]);
  });

  it('should send the last version of a changed request at the end of the hour', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 20);
    await boite.demander(iframe, 40);
    await boite.finDeLHeure();

    expect(boite.envoyes).toStrictEqual([request, iframe]);
  });

  it('should send nothing at the end of the hour when the request came back to the sent version', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 20);
    await boite.demander(request, 40);
    await boite.finDeLHeure();

    expect(boite.envoyes).toStrictEqual([request]);
  });

  it('should drop the held request once a new one is sent after the hour', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 20);
    await boite.demander(iframe, 60);
    await boite.finDeLHeure();

    expect(boite.envoyes).toStrictEqual([request, iframe]);
  });

  it('should send nothing at the end of the hour when the throttle state was forgotten', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 20);
    boite.oublier();
    await boite.finDeLHeure();

    expect(boite.envoyes).toStrictEqual([request]);
  });

  it('should send a new request once the hour is over', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 60);

    expect(boite.envoyes).toStrictEqual([request, qrCode]);
  });

  it('should schedule nothing for a repeated request', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(request, 20);

    expect(boite.delais()).toStrictEqual([]);
  });

  it('should cancel the scheduled sending once a new request is sent, even after several changes', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 20);
    await boite.demander(iframe, 40);
    await boite.demander(qrCode, 60);

    expect(boite.delais()).toStrictEqual([]);
  });

  it('should open a new hour when the held request is sent', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 20);
    await boite.finDeLHeure();
    await boite.demander(qrCode, 70);

    expect(boite.envoyes).toStrictEqual([request, qrCode]);
  });
});
