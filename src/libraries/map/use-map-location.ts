'use client';

import {
  hasMapLocationChanged,
  type MapLocation,
  type MapLocationConfig,
  parseMapLocation,
  toMapViewState
} from './map-location';

const STORAGE_KEY = 'mapLocation';

const getStoredLocation = (): MapLocation | null =>
  typeof window === 'undefined' ? null : parseMapLocation(sessionStorage.getItem(STORAGE_KEY));

export const invalidateMapLocationIfChanged = (config: MapLocationConfig): void => {
  if (hasMapLocationChanged(config, getStoredLocation())) {
    sessionStorage.removeItem(STORAGE_KEY);
  }
};

export const useMapLocation = () => toMapViewState(getStoredLocation());
