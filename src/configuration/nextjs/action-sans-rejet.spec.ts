import type { ServerActionResult } from '@arckit/nextjs/action';
import { describe, expect, it } from 'vitest';
import { actionSansRejet } from './action-sans-rejet';

const ignorer = () => undefined;

describe('actionSansRejet', () => {
  it('should give the action its input and return its success', async () => {
    const saluer = (nom: string): Promise<ServerActionResult<string, never>> =>
      Promise.resolve({ success: true, data: `Bonjour ${nom}` });

    expect(await actionSansRejet(ignorer)(saluer)('Camille')).toStrictEqual({ success: true, data: 'Bonjour Camille' });
  });

  it('should return the failure of the action unchanged', async () => {
    const refuser = (): Promise<ServerActionResult<void, 'refus'>> => Promise.resolve({ success: false, error: 'refus' });

    expect(await actionSansRejet(ignorer)(refuser)(undefined)).toStrictEqual({ success: false, error: 'refus' });
  });

  it('should turn a network failure into an internal error', async () => {
    const couper = (): Promise<ServerActionResult<void, never>> => Promise.reject(new TypeError('Failed to fetch'));

    expect(await actionSansRejet(ignorer)(couper)(undefined)).toStrictEqual({ success: false, error: 'internal-error' });
  });

  it('should report a request that never reached the server, without its input', async () => {
    const signalements: unknown[][] = [];
    const panne = new TypeError('Failed to fetch');
    const couper = (_: { message: string }): Promise<ServerActionResult<void, never>> => Promise.reject(panne);

    await actionSansRejet((...recu) => signalements.push(recu))(couper)({ message: 'Bonjour' });

    expect(signalements).toStrictEqual([[panne]]);
  });

  it('should not report a failure returned by the action', async () => {
    const signalements: unknown[] = [];
    const refuser = (): Promise<ServerActionResult<void, 'refus'>> => Promise.resolve({ success: false, error: 'refus' });

    await actionSansRejet((erreur) => signalements.push(erreur))(refuser)(undefined);

    expect(signalements).toStrictEqual([]);
  });
});
