import { type LieuxSource, lieuxSource } from '@/libraries/lieux-cache';

export const fetchLieuByIdFrom =
  ({ getLieuById }: LieuxSource) =>
  async (id: string) =>
    getLieuById(decodeURIComponent(id));

export const fetchLieuById = fetchLieuByIdFrom(lieuxSource);
