'use client';

import {
  hasMapLocationChanged,
  type MapLocation,
  type MapLocationConfig,
  parseMapLocation,
  toMapViewState
} from './map-location';
import { avecLeStockage } from './stockage';

const STORAGE_KEY = 'mapLocation';

const stockageDeSession = (): Storage => sessionStorage;

const getStoredLocation = (): MapLocation | null =>
  typeof window === 'undefined'
    ? null
    : parseMapLocation(avecLeStockage(stockageDeSession, (stockage) => stockage.getItem(STORAGE_KEY), null));

export const invalidateMapLocationIfChanged = (config: MapLocationConfig): void => {
  if (hasMapLocationChanged(config, getStoredLocation())) {
    avecLeStockage(stockageDeSession, (stockage) => stockage.removeItem(STORAGE_KEY), undefined);
  }
};

export const saveMapLocation = (location: MapLocation): void => {
  avecLeStockage(stockageDeSession, (stockage) => stockage.setItem(STORAGE_KEY, JSON.stringify(location)), undefined);
};

export const useMapLocation = () => toMapViewState(getStoredLocation());
