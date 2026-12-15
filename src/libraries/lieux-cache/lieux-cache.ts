import { inclusionNumeriqueFetchApi, LIEUX_ROUTE, type LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { inject, provide } from '@/libraries/injection';
import { sharedAcrossBundles } from '@/libraries/nextjs/shared-across-bundles';
import {
  type CacheBuilds,
  type CacheIdentity,
  type CacheStatus,
  type CacheTrigger,
  NO_CACHE_BUILD,
  recordBuild,
  toCacheStatus
} from './cache-status';
import { LIEUX_SOURCE, type LieuxSource } from './lieux-source.key';
import { buildStore, type LieuxStore, sourceOf, sourcesOf } from './lieux-store';
import type { OpeningHoursCache } from './opening-hours-cache';

type Lieu = LieuxRouteResponse[number];

type LieuxCacheState = CacheIdentity &
  CacheBuilds & {
    currentData: Promise<LieuxRouteResponse> | null;
    currentStore: Promise<LieuxStore> | null;
    currentRefresh: Promise<void> | null;
  };

// One store per process, shared across Next's server bundle layers so that
// POST /api/cache/reset (route-handler layer) and the fiche (pages layer) read
// the same instance. Still per-replica — multi-replica is handled separately.
const state = sharedAcrossBundles(
  'lieux-cache',
  (): LieuxCacheState => ({
    instanceId: crypto.randomUUID(),
    startedAt: new Date().toISOString(),
    currentData: null,
    currentStore: null,
    currentRefresh: null,
    ...NO_CACHE_BUILD
  })
);

const recordBuildOf = (data: LieuxRouteResponse, trigger: CacheTrigger): void => {
  Object.assign(state, recordBuild(state, { size: data.length, trigger, builtAt: new Date().toISOString() }));
};

const getData = (): Promise<LieuxRouteResponse> => {
  if (!state.currentData) {
    state.currentData = inclusionNumeriqueFetchApi(LIEUX_ROUTE, {}, undefined, { noCache: true })
      .then(([data]) => data)
      .catch((error: unknown) => {
        state.currentData = null;
        throw error;
      });
  }
  return state.currentData;
};

const getStore = (): Promise<LieuxStore> => {
  if (!state.currentStore) {
    state.currentStore = getData()
      .then((data) => {
        const store = buildStore(data);
        recordBuildOf(data, 'lazy');
        return store;
      })
      .catch((error: unknown) => {
        state.currentStore = null;
        throw error;
      });
  }
  return state.currentStore;
};

export const invalidateCache = (): Promise<void> => {
  if (!state.currentRefresh) {
    state.currentRefresh = inclusionNumeriqueFetchApi(LIEUX_ROUTE, {}, undefined, { noCache: true })
      .then(([data]) => data)
      .then((data) => {
        state.currentData = Promise.resolve(data);
        state.currentStore = Promise.resolve(buildStore(data));
        recordBuildOf(data, 'refresh');
      })
      .finally(() => {
        state.currentRefresh = null;
      });
  }
  return state.currentRefresh;
};

export const getAllLieux = async (): Promise<LieuxRouteResponse> => (await getStore()).all;

const getLieuById = async (id: string): Promise<Lieu | undefined> => (await getStore()).byId.get(id);

const getOpeningHoursCache = async (): Promise<OpeningHoursCache> => (await getStore()).openingHours;

provide(LIEUX_SOURCE, { getAllLieux, getLieuById, getOpeningHoursCache });

export const lieuxSource: LieuxSource = {
  getAllLieux: () => inject(LIEUX_SOURCE).getAllLieux(),
  getLieuById: (id) => inject(LIEUX_SOURCE).getLieuById(id),
  getOpeningHoursCache: () => inject(LIEUX_SOURCE).getOpeningHoursCache()
};

export const getSources = async (): Promise<string[]> => sourcesOf(await lieuxSource.getAllLieux());

export const inMemoryLieuxSource = (data: LieuxRouteResponse): LieuxSource => sourceOf(buildStore(data));

export const getCacheStatus = (): CacheStatus => toCacheStatus(state, { pid: process.pid, uptime: process.uptime() });
