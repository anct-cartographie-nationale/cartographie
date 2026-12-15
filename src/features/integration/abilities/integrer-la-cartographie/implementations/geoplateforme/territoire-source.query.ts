import { map, runPromise } from 'effect/Effect';
import { searchCommunes, searchEpcis } from '@/libraries/geoplateforme';
import type { TerritoireSource } from '../../domain/ports';
import { toCommunes, toEpcis } from './territoires.transfer';

export const geoplateformeTerritoireSource: TerritoireSource = {
  searchCommunes: (query) => runPromise(searchCommunes(query.trim()).pipe(map(toCommunes))),
  searchEpcis: (query) => runPromise(searchEpcis(query.trim()).pipe(map(toEpcis)))
};
