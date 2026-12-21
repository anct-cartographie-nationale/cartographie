import type { Effect } from 'effect/Effect';
import { key } from 'piqure';
import type { Address } from '@/libraries/geoplateforme';
import type { SourceDeSuggestions } from '../domain/ports';

export const SEARCH_SOURCES = key<() => Promise<SourceDeSuggestions<Effect<Address[], Error>>[]>>('search-sources');
