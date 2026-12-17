import type { Address } from '@/libraries/geoplateforme';
import {
  debouncedSuggestions,
  type SignalerUneSourceIndisponible,
  type SuggestionSource,
  searchAcross
} from '@/libraries/suggestions';

export const nomDeLAdresse = (adresse: Pick<Address, 'name' | 'label'> | null): string => adresse?.name ?? adresse?.label ?? '';

export const suggestionsDAdresses = (sources: () => SuggestionSource<Address>[], signaler: SignalerUneSourceIndisponible) =>
  debouncedSuggestions((saisie: string) => searchAcross(sources(), signaler)(saisie));
