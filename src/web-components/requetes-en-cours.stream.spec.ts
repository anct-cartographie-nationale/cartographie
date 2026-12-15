import { QueryClient } from '@tanstack/react-query';
import { firstValueFrom, Subject, skip, take, timer, toArray } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { requetesEnCours$ } from './requetes-en-cours.stream';

const requete = (client: QueryClient, cle: string) => {
  const reponse$ = new Subject<string>();
  const resultat = client.fetchQuery({ queryKey: [cle], queryFn: () => firstValueFrom(reponse$), retry: false });
  return {
    repondre: async () => {
      reponse$.next('reçu');
      await resultat;
    },
    echouer: async () => {
      reponse$.error(new Error('coupure'));
      await resultat.catch(() => undefined);
    }
  };
};

const prochaine = (client: QueryClient) => firstValueFrom(requetesEnCours$(client).pipe(skip(1)));

describe('requetesEnCours$', () => {
  it('should start without any request', async () => {
    expect(await firstValueFrom(requetesEnCours$(new QueryClient()))).toBe(0);
  });

  it('should count a request started before the subscription', async () => {
    const client = new QueryClient();
    const lieux = requete(client, 'lieux');
    const nombre = await firstValueFrom(requetesEnCours$(client));
    await lieux.repondre();

    expect(nombre).toBe(1);
  });

  it('should count a request started after the subscription', async () => {
    const client = new QueryClient();
    const nombre = prochaine(client);
    const lieux = requete(client, 'lieux');

    expect(await nombre).toBe(1);
    await lieux.repondre();
  });

  it('should come back to zero once the request is answered', async () => {
    const client = new QueryClient();
    const lieux = requete(client, 'lieux');
    const nombre = prochaine(client);
    await lieux.repondre();

    expect(await nombre).toBe(0);
  });

  it('should come back to zero once the request has failed', async () => {
    const client = new QueryClient();
    const lieux = requete(client, 'lieux');
    const nombre = prochaine(client);
    await lieux.echouer();

    expect(await nombre).toBe(0);
  });

  it('should give each count once while several requests follow one another', async () => {
    const client = new QueryClient();
    const nombres = firstValueFrom(requetesEnCours$(client).pipe(take(4), toArray()));
    const lieux = requete(client, 'lieux');
    const sources = requete(client, 'sources');
    await firstValueFrom(timer(0));
    await lieux.repondre();
    await firstValueFrom(timer(0));
    await sources.repondre();

    expect(await nombres).toStrictEqual([0, 2, 1, 0]);
  });

  it('should stop listening to the requests once unsubscribed', () => {
    const client = new QueryClient();
    requetesEnCours$(client).subscribe().unsubscribe();

    expect(client.getQueryCache().hasListeners()).toBe(false);
  });
});
