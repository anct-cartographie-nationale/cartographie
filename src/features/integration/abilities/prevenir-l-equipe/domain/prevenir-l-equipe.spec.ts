import { describe, expect, it } from 'vitest';
import { CodeDeTerritoire } from '../../../domain/code-de-territoire';
import { Courriel } from '../../../domain/courriel';
import type { IntegrationRequest } from '../../../domain/integration-request';
import type { SuiviDUneDemande } from './ports';
import { prevenirLEquipe } from './prevenir-l-equipe';

const MINUTE = 60 * 1000;

const aLaMinute = (minutes: number): Date => new Date(minutes * MINUTE);

const request: IntegrationRequest = {
  email: Courriel('marie@example.fr'),
  territoire: { type: 'departement', code: CodeDeTerritoire('29'), nom: 'Finistère' },
  vue: 'filtree',
  sortie: 'lien',
  lien: 'https://carto.test/bretagne/finistere'
};

const qrCode: IntegrationRequest = { ...request, sortie: 'qr-code' };

const iframe: IntegrationRequest = { ...request, sortie: 'iframe', code: '<iframe></iframe>' };

const boiteEnMemoire = () => {
  const envoyes: IntegrationRequest[] = [];
  const taches = new Map<number, { envoi: (maintenant: Date) => Promise<void>; delai: number }>();
  const suivis = new Map<string, SuiviDUneDemande>();
  const prevenir = prevenirLEquipe({
    envoyerLaDemande: ({ demande }) => {
      envoyes.push(demande);
      return Promise.resolve();
    },
    programmerUnEnvoi: (envoi, delai) => {
      const id = taches.size;
      taches.set(id, { envoi, delai });
      return () => taches.delete(id);
    },
    lireLeSuivi: (cle) => suivis.get(cle),
    enregistrerLeSuivi: (cle, suivi) => {
      suivis.set(cle, suivi);
    }
  });

  return {
    envoyes,
    delais: () => Array.from(taches.values(), ({ delai }) => delai),
    oublier: () => suivis.clear(),
    demander: async (demande: IntegrationRequest, minutes: number) =>
      (await prevenir({ demande, maintenant: aLaMinute(minutes) })).data,
    finDeLHeure: async () => {
      await Promise.all(Array.from(taches.values(), ({ envoi }) => envoi(aLaMinute(60))));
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

  it('should tell which message was sent', async () => {
    const boite = boiteEnMemoire();

    await expect(boite.demander(request, 0)).resolves.toStrictEqual({
      suite: 'envoyee',
      message: {
        objet: '[Cartographie] Nouvelle intégration de la cartographie via un copier / coller - Finistère',
        repondreA: 'marie@example.fr',
        demande: request,
        envoyeeLe: aLaMinute(0)
      }
    });
  });

  it('should tell when a changed request will be sent', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);

    await expect(boite.demander(qrCode, 20)).resolves.toStrictEqual({ suite: 'programmee', le: aLaMinute(60) });
  });

  it('should tell the same time for a request changed again', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 20);

    await expect(boite.demander(iframe, 40)).resolves.toStrictEqual({ suite: 'programmee', le: aLaMinute(60) });
  });

  it('should tell that a repeated request is ignored', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);

    await expect(boite.demander(request, 20)).resolves.toStrictEqual({ suite: 'ignoree' });
  });
});
