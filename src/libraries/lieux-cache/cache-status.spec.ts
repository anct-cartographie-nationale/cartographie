import { describe, expect, it } from 'vitest';
import { type CacheBuilds, NO_CACHE_BUILD, recordBuild, toCacheStatus } from './cache-status';

const FIRST_BUILD = '2026-12-15T08:00:00.000Z';
const SECOND_BUILD = '2026-12-15T09:00:00.000Z';

const cacheWithItsStore = (builds: CacheBuilds) => ({
  instanceId: 'instance',
  startedAt: FIRST_BUILD,
  currentStore: Promise.resolve([]),
  ...builds
});

const firstBuild = recordBuild(NO_CACHE_BUILD, { size: 3, trigger: 'lazy', builtAt: FIRST_BUILD });

describe('recordBuild', () => {
  it('should record the first build of the store', () => {
    expect(firstBuild).toStrictEqual({
      storeBuiltAt: FIRST_BUILD,
      lastRefreshedAt: FIRST_BUILD,
      lastTrigger: 'lazy',
      buildCount: 1,
      size: 3
    });
  });

  it('should keep the first build date and record the refresh', () => {
    expect(recordBuild(firstBuild, { size: 5, trigger: 'refresh', builtAt: SECOND_BUILD })).toStrictEqual({
      storeBuiltAt: FIRST_BUILD,
      lastRefreshedAt: SECOND_BUILD,
      lastTrigger: 'refresh',
      buildCount: 2,
      size: 5
    });
  });

  it('should leave the previous builds unchanged', () => {
    recordBuild(firstBuild, { size: 5, trigger: 'refresh', builtAt: SECOND_BUILD });

    expect(firstBuild.buildCount).toBe(1);
  });
});

describe('toCacheStatus', () => {
  it('should give the status of a cache without its store, with its uptime in whole seconds', () => {
    expect(toCacheStatus(cacheWithItsStore(firstBuild), { pid: 42, uptime: 12.6 })).toStrictEqual({
      instanceId: 'instance',
      pid: 42,
      uptimeSec: 13,
      startedAt: FIRST_BUILD,
      storeBuiltAt: FIRST_BUILD,
      lastRefreshedAt: FIRST_BUILD,
      lastTrigger: 'lazy',
      buildCount: 1,
      size: 3
    });
  });

  it('should give the status of a cache never built', () => {
    expect(toCacheStatus(cacheWithItsStore(NO_CACHE_BUILD), { pid: 42, uptime: 0.4 })).toStrictEqual({
      instanceId: 'instance',
      pid: 42,
      uptimeSec: 0,
      startedAt: FIRST_BUILD,
      storeBuiltAt: null,
      lastRefreshedAt: null,
      lastTrigger: null,
      buildCount: 0,
      size: null
    });
  });
});
