import { describe, expect, it } from 'vitest';
import { fetchAddressSuggestions } from '@/libraries/geoplateforme';
import { fetchLieuxSuggestions, fetchMediateursSuggestions } from '@/libraries/inclusion-numerique-api/search';
import { searchSources } from './search-sources.query';

describe('search sources', () => {
  it('should search the mediateurs, then the lieux, then the addresses', () => {
    expect(searchSources).toStrictEqual([
      { name: 'médiateurs', search: fetchMediateursSuggestions },
      { name: 'lieux', search: fetchLieuxSuggestions },
      { name: 'adresses', search: fetchAddressSuggestions }
    ]);
  });
});
