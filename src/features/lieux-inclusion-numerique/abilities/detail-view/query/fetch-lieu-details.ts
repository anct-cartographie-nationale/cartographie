import { cache } from 'react';
import { type LieuxSource, lieuxCacheSource } from '@/libraries/lieux-cache';

export const fetchLieuDetailsFrom =
  ({ getLieuById }: LieuxSource) =>
  async (id: string) =>
    getLieuById(decodeURIComponent(id));

export const fetchLieuDetails = cache(fetchLieuDetailsFrom(lieuxCacheSource));
