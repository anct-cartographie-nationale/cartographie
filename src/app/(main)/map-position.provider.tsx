'use client';

import type { FC, PropsWithChildren } from 'react';
import { provide } from '@/libraries/injection';
import { invalidateMapLocationIfChanged, MAP_CONFIG } from '@/libraries/map';
import { lireMapPosition } from '@/libraries/map/map-position';
import { useSearchParams } from '@/libraries/nextjs/shim';

export const MapPositionProvider: FC<PropsWithChildren> = ({ children }) => {
  const searchParams = useSearchParams();
  const mapPosition = lireMapPosition(Object.fromEntries(searchParams));

  provide(MAP_CONFIG, mapPosition);
  invalidateMapLocationIfChanged(mapPosition);

  return children;
};
