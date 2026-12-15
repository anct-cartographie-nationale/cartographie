import type { Feature, Point } from 'geojson';

export type GeocodedCommune = {
  code: string;
  nom: string;
  codeDepartement: string;
  population: number;
  latitude: number;
  longitude: number;
};

export type GeocodedEpci = {
  id: string;
  nom: string;
  communes: string[];
  latitude: number;
  longitude: number;
};

export type CommuneProperties = {
  toponym: string;
  citycode?: string[];
  depcode?: string[];
  extrafields?: { population?: string };
};

export type EpciProperties = {
  toponym: string;
  extrafields?: { cleabs?: string; codes_insee_des_communes_membres?: string[] };
};

export type MunicipalityProperties = {
  citycode: string;
  name: string;
  context: string;
  population?: number;
};

export type CommuneFeature = Feature<Point, CommuneProperties>;

export type MunicipalityFeature = Feature<Point, MunicipalityProperties>;

export type EpciFeature = Feature<Point, EpciProperties>;

const SUGGESTIONS_LIMIT = 8;

const CODE_POSTAL = /^\d{5}$/;

export const featureToCommune = ({ properties, geometry }: CommuneFeature): GeocodedCommune => ({
  code: properties.citycode?.[0] ?? '',
  nom: properties.toponym,
  codeDepartement: properties.depcode?.[0] ?? '',
  population: Number(properties.extrafields?.population ?? 0),
  latitude: geometry.coordinates[1] ?? 0,
  longitude: geometry.coordinates[0] ?? 0
});

export const municipalityToCommune = ({ properties, geometry }: MunicipalityFeature): GeocodedCommune => ({
  code: properties.citycode,
  nom: properties.name,
  codeDepartement: properties.context.split(',', 1).join().trim(),
  population: properties.population ?? 0,
  latitude: geometry.coordinates[1] ?? 0,
  longitude: geometry.coordinates[0] ?? 0
});

export const featureToEpci = ({ properties, geometry }: EpciFeature): GeocodedEpci => ({
  id: properties.extrafields?.cleabs ?? '',
  nom: properties.toponym,
  communes: properties.extrafields?.codes_insee_des_communes_membres ?? [],
  latitude: geometry.coordinates[1] ?? 0,
  longitude: geometry.coordinates[0] ?? 0
});

export const isPostcode = (input: string): boolean => CODE_POSTAL.test(input);

export const administrativeUnitSearchParams = (category: 'commune' | 'epci', input: string): Record<string, string> => ({
  q: input,
  index: 'poi',
  category,
  limit: String(SUGGESTIONS_LIMIT)
});

export const municipalitySearchParams = (postcode: string): Record<string, string> => ({
  q: postcode,
  type: 'municipality',
  limit: String(SUGGESTIONS_LIMIT)
});
