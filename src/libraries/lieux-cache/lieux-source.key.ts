import { key } from 'piqure';
import type { LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import type { OpeningHoursCache } from './opening-hours-cache';

type Lieu = LieuxRouteResponse[number];

export type LieuxSource = {
  getAllLieux: () => Promise<LieuxRouteResponse>;
  getLieuById: (id: string) => Promise<Lieu | undefined>;
  getOpeningHoursCache: () => Promise<OpeningHoursCache>;
};

export const LIEUX_SOURCE = key<LieuxSource>('lieux-source');
