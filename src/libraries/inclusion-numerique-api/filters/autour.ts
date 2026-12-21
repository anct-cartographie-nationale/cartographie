import type { Autour } from './autour.schema';

export const AUTOUR_PATH = '/autour';

const AUTOUR_PARAMS = ['lat', 'lng', 'adresse', 'commune', 'geolocalise'];

export const withoutAutourParams = (searchParams: URLSearchParams): URLSearchParams =>
  new URLSearchParams([...searchParams].filter(([param]) => !AUTOUR_PARAMS.includes(param)));

export const autourHref = ({ lat, lng, adresse, commune, geolocalise }: Autour, searchParams: URLSearchParams): string => {
  const params = withoutAutourParams(searchParams);
  params.delete('page');
  params.set('lat', String(lat));
  params.set('lng', String(lng));
  if (adresse != null) {
    params.set('adresse', adresse);
  }
  if (commune != null) {
    params.set('commune', commune);
  }
  if (geolocalise != null) {
    params.set('geolocalise', geolocalise);
  }
  return `${AUTOUR_PATH}?${params}`;
};

export const autourKey = ({ lat, lng }: Pick<Autour, 'lat' | 'lng'>): string => `${lat},${lng}`;

export const isMapCentreAutour = ({ adresse, geolocalise }: Pick<Autour, 'adresse' | 'geolocalise'>): boolean =>
  adresse == null && geolocalise == null;

export const autourLocalisation = (autour: Autour): { latitude: number; longitude: number } | undefined =>
  isMapCentreAutour(autour) ? undefined : { latitude: autour.lat, longitude: autour.lng };

export const autourNavigation = (pathname: string, searchParams: URLSearchParams): 'push' | 'replace' =>
  pathname === AUTOUR_PATH && !searchParams.has('adresse') && !searchParams.has('geolocalise') ? 'replace' : 'push';
