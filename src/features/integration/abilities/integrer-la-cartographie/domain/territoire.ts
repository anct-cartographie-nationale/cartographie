import {
  type Departement,
  departementMatchingCode,
  getDepartementCodeFromInsee,
  type Region,
  regionMatchingDepartement
} from '@/libraries/collectivites';

export type TerritoireType = 'region' | 'departement' | 'epci' | 'commune';

type TerritoireFilterType = 'regions' | 'departements' | 'communes';

type Localisation = {
  readonly latitude: number;
  readonly longitude: number;
};

export type Territoire = {
  readonly type: TerritoireType;
  readonly code: string;
  readonly nom: string;
  readonly localisation: Localisation;
  readonly zoom: number;
  readonly path: string;
  readonly filtre: {
    readonly type: TerritoireFilterType;
    readonly codes: string[];
  };
};

export type Commune = {
  readonly code: string;
  readonly nom: string;
  readonly codeDepartement: string;
  readonly localisation: Localisation;
};

export type Epci = {
  readonly code: string;
  readonly nom: string;
  readonly localisation: Localisation;
  readonly communes: string[];
};

const COMMUNE_ZOOM = 13;
const EPCI_ZOOM = 11;

const regionPath = (region: Region): string => `/${region.slug}`;

const departementPath = (departement: Departement | undefined, regions: Region[]): string => {
  if (!departement) {
    return '/';
  }
  const region = regions.find(regionMatchingDepartement(departement));
  return region ? `/${region.slug}/${departement.slug}` : '/';
};

export const territoireFromRegion = (region: Region): Territoire => ({
  type: 'region',
  code: region.code,
  nom: region.nom,
  localisation: region.localisation,
  zoom: region.zoom,
  path: regionPath(region),
  filtre: { type: 'regions', codes: [region.code] }
});

export const territoireFromDepartement = (departement: Departement, regions: Region[]): Territoire => ({
  type: 'departement',
  code: departement.code,
  nom: departement.nom,
  localisation: departement.localisation,
  zoom: departement.zoom,
  path: departementPath(departement, regions),
  filtre: { type: 'departements', codes: [departement.code] }
});

export const territoireFromCommune = (commune: Commune, departements: Departement[], regions: Region[]): Territoire => ({
  type: 'commune',
  code: commune.code,
  nom: commune.nom,
  localisation: commune.localisation,
  zoom: COMMUNE_ZOOM,
  path: departementPath(departements.find(departementMatchingCode(commune.codeDepartement)), regions),
  filtre: { type: 'communes', codes: [commune.code] }
});

const mostRepresentedDepartementCode = (codesInsee: string[]): string | undefined => {
  const communesParDepartement = Map.groupBy(codesInsee, getDepartementCodeFromInsee);
  return [...communesParDepartement.entries()].toSorted(([, a], [, b]) => b.length - a.length)[0]?.[0];
};

export const territoireFromEpci = (epci: Epci, departements: Departement[], regions: Region[]): Territoire => ({
  type: 'epci',
  code: epci.code,
  nom: epci.nom,
  localisation: epci.localisation,
  zoom: EPCI_ZOOM,
  path: departementPath(departements.find(departementMatchingCode(mostRepresentedDepartementCode(epci.communes))), regions),
  filtre: { type: 'communes', codes: epci.communes }
});
