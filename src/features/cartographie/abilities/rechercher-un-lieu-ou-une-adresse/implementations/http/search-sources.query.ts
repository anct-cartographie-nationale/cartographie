import { fetchAddressSuggestions } from '@/libraries/geoplateforme';
import { fetchLieuxSuggestions, fetchMediateursSuggestions } from '@/libraries/inclusion-numerique-api/search';
import type { SourceDeSuggestions } from '../../domain/ports';

export const searchSources: SourceDeSuggestions<ReturnType<typeof fetchAddressSuggestions>>[] = [
  { name: 'médiateurs', search: fetchMediateursSuggestions },
  { name: 'lieux', search: fetchLieuxSuggestions },
  { name: 'adresses', search: fetchAddressSuggestions }
];
