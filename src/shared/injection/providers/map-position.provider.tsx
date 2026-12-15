'use client';

import type { FC, PropsWithChildren } from 'react';
import { provide } from '@/libraries/injection';
import { invalidateMapLocationIfChanged, MAP_CONFIG } from '@/libraries/map';
import { mapPositionSchema } from '@/libraries/map/map-position.schema';
import { useSearchParams } from '@/libraries/nextjs/shim';

export const MapPositionProvider: FC<PropsWithChildren> = ({ children }) => {
  const searchParams = useSearchParams();
  const mapPosition = mapPositionSchema.parse(Object.fromEntries(searchParams));

  provide(MAP_CONFIG, mapPosition);
  invalidateMapLocationIfChanged(mapPosition);

  return children;
};
