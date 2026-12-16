import type { Commune, Epci } from './territoire';

export type TerritoireSource = {
  readonly searchCommunes: (query: string) => Promise<Commune[]>;
  readonly searchEpcis: (query: string) => Promise<Epci[]>;
};
