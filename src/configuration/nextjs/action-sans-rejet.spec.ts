import type { ServerActionResult } from '@arckit/nextjs/action';
import { describe, expect, it } from 'vitest';
import { actionSansRejet } from './action-sans-rejet';

class ActionInconnue extends Error {}

const estUneActionInconnue = (erreur: unknown): boolean => erreur instanceof ActionInconnue;

const rechargementTemoin = (accepte: boolean) => {
  const appels: string[] = [];
  return {
    appels,
    tenter: () => {
      appels.push('tenter');
      return accepte;
    },
    clore: () => {
      appels.push('clore');
    }
  };
};

const reactions = (signalements: unknown[] = [], rechargement = rechargementTemoin(true)) => ({
  signaler: (erreur: Error) => {
    signalements.push(erreur);
  },
  estUneActionInconnue,
  rechargement
});

describe('actionSansRejet', () => {
  it('should give the action its input and return its success', async () => {
    const saluer = (nom: string): Promise<ServerActionResult<string, never>> =>
      Promise.resolve({ success: true, data: `Bonjour ${nom}` });

    expect(await actionSansRejet(reactions())(saluer)('Camille')).toStrictEqual({ success: true, data: 'Bonjour Camille' });
  });

  it('should return the failure of the action unchanged', async () => {
    const refuser = (): Promise<ServerActionResult<void, 'refus'>> => Promise.resolve({ success: false, error: 'refus' });

    expect(await actionSansRejet(reactions())(refuser)(undefined)).toStrictEqual({ success: false, error: 'refus' });
  });

  it('should turn a network failure into an internal error', async () => {
    const couper = (): Promise<ServerActionResult<void, never>> => Promise.reject(new TypeError('Failed to fetch'));

    expect(await actionSansRejet(reactions())(couper)(undefined)).toStrictEqual({ success: false, error: 'internal-error' });
  });

  it('should report a request that never reached the server, without its input', async () => {
    const signalements: unknown[][] = [];
    const panne = new TypeError('Failed to fetch');
    const couper = (_: { message: string }): Promise<ServerActionResult<void, never>> => Promise.reject(panne);

    await actionSansRejet({ ...reactions(), signaler: (...recu) => signalements.push(recu) })(couper)({ message: 'Bonjour' });

    expect(signalements).toStrictEqual([[panne]]);
  });

  it('should report a rejection that is not an error as an error', async () => {
    const signalements: unknown[] = [];
    const rejeter = (): Promise<ServerActionResult<void, never>> => Promise.reject('coupure');

    await actionSansRejet(reactions(signalements))(rejeter)(undefined);

    expect(signalements).toStrictEqual([new Error('coupure')]);
  });

  it('should not report a failure returned by the action', async () => {
    const signalements: unknown[] = [];
    const refuser = (): Promise<ServerActionResult<void, 'refus'>> => Promise.resolve({ success: false, error: 'refus' });

    await actionSansRejet(reactions(signalements))(refuser)(undefined);

    expect(signalements).toStrictEqual([]);
  });

  it('should close the reload attempt once the action answers', async () => {
    const rechargement = rechargementTemoin(true);
    const refuser = (): Promise<ServerActionResult<void, 'refus'>> => Promise.resolve({ success: false, error: 'refus' });

    await actionSansRejet(reactions([], rechargement))(refuser)(undefined);

    expect(rechargement.appels).toStrictEqual(['clore']);
  });

  it('should not try to reload after a network failure', async () => {
    const rechargement = rechargementTemoin(true);
    const couper = (): Promise<ServerActionResult<void, never>> => Promise.reject(new TypeError('Failed to fetch'));

    await actionSansRejet(reactions([], rechargement))(couper)(undefined);

    expect(rechargement.appels).toStrictEqual([]);
  });

  it('should reload without reporting when the server no longer knows the action', async () => {
    const signalements: unknown[] = [];
    const rechargement = rechargementTemoin(true);
    const deployer = (): Promise<ServerActionResult<void, never>> => Promise.reject(new ActionInconnue('not found'));

    const resultat = await actionSansRejet(reactions(signalements, rechargement))(deployer)(undefined);

    expect({ resultat, signalements, appels: rechargement.appels }).toStrictEqual({
      resultat: { success: false, error: 'internal-error' },
      signalements: [],
      appels: ['tenter']
    });
  });

  it('should report an unknown action when the reload was already tried', async () => {
    const signalements: unknown[] = [];
    const inconnue = new ActionInconnue('not found');
    const deployer = (): Promise<ServerActionResult<void, never>> => Promise.reject(inconnue);

    await actionSansRejet(reactions(signalements, rechargementTemoin(false)))(deployer)(undefined);

    expect(signalements).toStrictEqual([inconnue]);
  });
});
