import { describe, expect, it } from 'vitest';
import type { IntegrationRequest } from '@/features/integration/domain';
import { type Scheduler, type ThrottleState, throttledIntegrationRequest } from './throttled-integration-request';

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
  const taches = new Map<number, () => Promise<void>>();
  const state: ThrottleState = new Map();
  const scheduler: Scheduler = {
    now: () => instant.courant,
    schedule: (task) => {
      const id = taches.size;
      taches.set(id, task);
      return () => taches.delete(id);
    }
  };
  const envoyer = throttledIntegrationRequest(
    (message) => {
      envoyes.push(message);
      return Promise.resolve();
    },
    state,
    scheduler
  );

  return {
    envoyes,
    oublier: () => state.clear(),
    demander: async (demande: IntegrationRequest, minutes: number) => {
      instant.courant = minutes * MINUTE;
      await envoyer(demande);
    },
    finDeLHeure: async () => {
      instant.courant = 60 * MINUTE;
      await Promise.all([...taches.values()].map((tache) => tache()));
    }
  };
};

describe('throttled integration request', () => {
  it('should send the first request at once', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);

    expect(boite.envoyes).toStrictEqual([request]);
  });

  it('should not send a changed request before the end of the hour', async () => {
    const boite = boiteEnMemoire();

    await boite.demander(request, 0);
    await boite.demander(qrCode, 20);

    expect(boite.envoyes).toStrictEqual([request]);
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

  it('should hold a changed request with the shared state and the timer by default', async () => {
    const envoyes: IntegrationRequest[] = [];
    const envoyer = throttledIntegrationRequest((message) => {
      envoyes.push(message);
      return Promise.resolve();
    });

    await envoyer({ ...request, email: 'etat-partage@example.fr' });
    await envoyer({ ...qrCode, email: 'etat-partage@example.fr' });

    expect(envoyes).toStrictEqual([{ ...request, email: 'etat-partage@example.fr' }]);
  });
});
