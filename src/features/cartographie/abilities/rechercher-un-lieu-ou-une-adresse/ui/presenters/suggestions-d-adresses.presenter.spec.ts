import { succeed } from 'effect/Effect';
import { describe, expect, it } from 'vitest';
import { nomDeLAdresse, suggestionsDAdresses } from './suggestions-d-adresses.presenter';

const MAIRIE = { id: 'mairie', label: '1 place de la Mairie', city: '', citycode: '', postcode: '', street: '' };

describe('nomDeLAdresse', () => {
  it('should prefer the name of the address', () => {
    expect(nomDeLAdresse({ name: 'Mairie', label: '1 place de la Mairie' })).toBe('Mairie');
  });

  it('should fall back on the label of an address without a name', () => {
    expect(nomDeLAdresse({ label: '1 place de la Mairie' })).toBe('1 place de la Mairie');
  });

  it('should be empty without an address', () => {
    expect(nomDeLAdresse(null)).toBe('');
  });
});

describe('suggestionsDAdresses', () => {
  it('should suggest the addresses found by the sources', async () => {
    const suggestions = suggestionsDAdresses(
      () => [{ name: 'adresses', search: () => succeed([MAIRIE]) }],
      () => undefined
    );

    await expect(suggestions('mairie')).resolves.toEqual({ items: [MAIRIE], isLoading: false });
  });
});
