export type MapLocation = { zoom: number; lng: number; lat: number };

export type MapLocationConfig = {
  zoom?: number | undefined;
  latitude?: number | undefined;
  longitude?: number | undefined;
};

export type MapViewState = { zoom: number; longitude: number; latitude: number };

const estUnNombre = (valeur: unknown): valeur is number => typeof valeur === 'number';

const enMapLocation = (valeur: unknown): MapLocation | null => {
  if (typeof valeur !== 'object' || valeur === null || !('zoom' in valeur && 'lng' in valeur && 'lat' in valeur)) {
    return null;
  }
  const { zoom, lng, lat } = valeur;
  return estUnNombre(zoom) && estUnNombre(lng) && estUnNombre(lat) ? { zoom, lng, lat } : null;
};

export const parseMapLocation = (raw: string | null): MapLocation | null => (raw ? enMapLocation(JSON.parse(raw)) : null);

export const toMapViewState = (location: MapLocation | null): MapViewState | null =>
  location ? { zoom: location.zoom, longitude: location.lng, latitude: location.lat } : null;

export const hasMapLocationChanged = (config: MapLocationConfig, stored: MapLocation | null): boolean =>
  stored != null &&
  ((config.zoom != null && config.zoom !== stored.zoom) ||
    (config.latitude != null && config.latitude !== stored.lat) ||
    (config.longitude != null && config.longitude !== stored.lng));
