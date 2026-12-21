import { succeed } from 'effect/Effect';
import { describe, expect, it } from 'vitest';
import { suggestionsDAdresses } from './suggestions-d-adresses.presenter';

const MAIRIE = { id: 'mairie', label: '1 place de la Mairie', city: '', citycode: '', postcode: '', street: '' };

describe('suggestionsDAdresses', () => {
  it('should suggest the addresses found by the sources', async () => {
    const suggestions = suggestionsDAdresses(
      () => Promise.resolve([{ name: 'adresses', search: () => succeed([MAIRIE]) }]),
      () => undefined
    );

    await expect(suggestions('mairie')).resolves.toEqual({ items: [MAIRIE], isLoading: false });
  });
});
