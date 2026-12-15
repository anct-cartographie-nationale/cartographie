export type CacheTrigger = 'lazy' | 'refresh';

export type CacheBuilds = {
  storeBuiltAt: string | null;
  lastRefreshedAt: string | null;
  lastTrigger: CacheTrigger | null;
  buildCount: number;
  size: number | null;
};

export type CacheIdentity = {
  instanceId: string;
  startedAt: string;
};

export type CacheStatus = CacheIdentity &
  CacheBuilds & {
    pid: number;
    uptimeSec: number;
  };

export const NO_CACHE_BUILD: CacheBuilds = {
  storeBuiltAt: null,
  lastRefreshedAt: null,
  lastTrigger: null,
  buildCount: 0,
  size: null
};

export const recordBuild = (
  builds: CacheBuilds,
  build: { size: number; trigger: CacheTrigger; builtAt: string }
): CacheBuilds => ({
  storeBuiltAt: builds.storeBuiltAt ?? build.builtAt,
  lastRefreshedAt: build.builtAt,
  lastTrigger: build.trigger,
  buildCount: builds.buildCount + 1,
  size: build.size
});

export const toCacheStatus = (cache: CacheIdentity & CacheBuilds, running: { pid: number; uptime: number }): CacheStatus => ({
  instanceId: cache.instanceId,
  pid: running.pid,
  uptimeSec: Math.round(running.uptime),
  startedAt: cache.startedAt,
  storeBuiltAt: cache.storeBuiltAt,
  lastRefreshedAt: cache.lastRefreshedAt,
  lastTrigger: cache.lastTrigger,
  buildCount: cache.buildCount,
  size: cache.size
});
