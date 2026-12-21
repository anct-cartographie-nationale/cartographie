import type { Address } from '@/libraries/geoplateforme';
import {
  debouncedSuggestions,
  type SignalerUneSourceIndisponible,
  type SuggestionSource,
  searchAcrossLoaded
} from '@/libraries/suggestions';

export const suggestionsDAdresses = (
  sources: () => Promise<SuggestionSource<Address>[]>,
  signaler: SignalerUneSourceIndisponible
) => debouncedSuggestions(searchAcrossLoaded(sources, signaler));
