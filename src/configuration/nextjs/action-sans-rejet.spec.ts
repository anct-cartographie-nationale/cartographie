import type { ServerActionResult } from '@arckit/nextjs/action';
import { describe, expect, it } from 'vitest';
import { actionSansRejet } from './action-sans-rejet';

describe('actionSansRejet', () => {
  it('should give the action its input and return its success', async () => {
    const saluer = (nom: string): Promise<ServerActionResult<string, never>> =>
      Promise.resolve({ success: true, data: `Bonjour ${nom}` });

    expect(await actionSansRejet(saluer)('Camille')).toStrictEqual({ success: true, data: 'Bonjour Camille' });
  });

  it('should return the failure of the action unchanged', async () => {
    const refuser = (): Promise<ServerActionResult<void, 'refus'>> => Promise.resolve({ success: false, error: 'refus' });

    expect(await actionSansRejet(refuser)(undefined)).toStrictEqual({ success: false, error: 'refus' });
  });

  it('should turn a network failure into an internal error', async () => {
    const couper = (): Promise<ServerActionResult<void, never>> => Promise.reject(new TypeError('Failed to fetch'));

    expect(await actionSansRejet(couper)(undefined)).toStrictEqual({ success: false, error: 'internal-error' });
  });
});
