import type { Address } from '@/libraries/geoplateforme';
import { fetchAddressSuggestions } from '@/libraries/geoplateforme';
import { fetchLieuxSuggestions, fetchMediateursSuggestions } from '@/libraries/inclusion-numerique-api/search';
import type { SuggestionSource } from '@/libraries/ui/primitives/debounced-suggestions';

export const searchSources: SuggestionSource<Address>[] = [
  { name: 'médiateurs', search: fetchMediateursSuggestions },
  { name: 'lieux', search: fetchLieuxSuggestions },
  { name: 'adresses', search: fetchAddressSuggestions }
];
