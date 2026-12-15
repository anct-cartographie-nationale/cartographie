import type { LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { indexLieuxById } from './index-lieux-by-id';
import type { LieuxSource } from './lieux-source.key';
import { OpeningHoursCache } from './opening-hours-cache';

type Lieu = LieuxRouteResponse[number];

export type LieuxStore = {
  all: LieuxRouteResponse;
  byId: Map<string, Lieu>;
  openingHours: OpeningHoursCache;
};

const collator = new Intl.Collator('fr', { sensitivity: 'base' });

export const buildStore = (data: LieuxRouteResponse): LieuxStore => ({
  all: [...data].sort((a, b) => collator.compare(a.nom, b.nom)),
  byId: indexLieuxById(data),
  openingHours: new OpeningHoursCache(data)
});

export const sourceOf = (store: LieuxStore): LieuxSource => ({
  getAllLieux: async () => store.all,
  getLieuById: async (id) => store.byId.get(id),
  getOpeningHoursCache: async () => store.openingHours
});

export const sourcesOf = (lieux: LieuxRouteResponse): string[] =>
  [...new Set(lieux.map((lieu) => lieu.source).filter(Boolean))].sort((a, b) => collator.compare(a, b));
