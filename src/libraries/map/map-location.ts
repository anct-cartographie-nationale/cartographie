import { z } from 'zod';

const mapLocationSchema = z.object({ zoom: z.number(), lng: z.number(), lat: z.number() });

export type MapLocation = z.infer<typeof mapLocationSchema>;

export type MapLocationConfig = {
  zoom?: number | undefined;
  latitude?: number | undefined;
  longitude?: number | undefined;
};

export type MapViewState = { zoom: number; longitude: number; latitude: number };

export const parseMapLocation = (raw: string | null): MapLocation | null =>
  (raw ? mapLocationSchema.safeParse(JSON.parse(raw)).data : undefined) ?? null;

export const toMapViewState = (location: MapLocation | null): MapViewState | null =>
  location ? { zoom: location.zoom, longitude: location.lng, latitude: location.lat } : null;

export const hasMapLocationChanged = (config: MapLocationConfig, stored: MapLocation | null): boolean =>
  stored != null &&
  ((config.zoom != null && config.zoom !== stored.zoom) ||
    (config.latitude != null && config.latitude !== stored.lat) ||
    (config.longitude != null && config.longitude !== stored.lng));
