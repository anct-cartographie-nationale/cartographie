import type { BBox } from 'geojson';

export const estDansLaVue =
  ({ boundingBox: [ouest, sud, est, nord] }: { boundingBox: BBox }) =>
  ({ latitude, longitude }: { latitude: number; longitude: number }): boolean =>
    latitude >= sud && latitude <= nord && longitude >= ouest && longitude <= est;
