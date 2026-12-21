import type { TerritoireSource } from '../../domain/ports';
import { toCommunes, toEpcis } from './territoires.transfer';

const chargerLaGeoplateforme = () => Promise.all([import('effect/Effect'), import('@/libraries/geoplateforme')]);

export const geoplateformeTerritoireSource: TerritoireSource = {
  searchCommunes: async (query) => {
    const [{ map, runPromise }, { searchCommunes }] = await chargerLaGeoplateforme();
    return runPromise(searchCommunes(query.trim()).pipe(map(toCommunes)));
  },
  searchEpcis: async (query) => {
    const [{ map, runPromise }, { searchEpcis }] = await chargerLaGeoplateforme();
    return runPromise(searchEpcis(query.trim()).pipe(map(toEpcis)));
  }
};
