import { key } from 'piqure';
import type { Address } from '@/libraries/geoplateforme';
import type { SuggestionSource } from '@/libraries/ui/primitives/debounced-suggestions';

export const SEARCH_SOURCES = key<SuggestionSource<Address>[]>('search-sources');
