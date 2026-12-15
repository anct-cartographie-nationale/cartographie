import type { Departement, Region } from '@/libraries/collectivites';
import { API_BASE_URL } from '@/libraries/inclusion-numerique-api/api-base-url.key';
import type { LieuDetails, LieuListItem } from '@/libraries/inclusion-numerique-api/types';
import { inject } from '@/libraries/injection';

const INTROUVABLE = 404;

export type RegionWithCount = Region & { nombreLieux: number };
export type DepartementWithCount = Departement & { nombreLieux: number };

const buildUrl = (path: string, searchParams?: URLSearchParams) => {
  const base = `${inject(API_BASE_URL)}${path}`;
  return searchParams?.toString() ? `${base}?${searchParams.toString()}` : base;
};

export const buildExportUrl = (path: string, searchParams?: URLSearchParams) => buildUrl(path, searchParams);

export type AllStats = { regions: RegionWithCount[]; departements: DepartementWithCount[] };

const fetchAllStats = async (searchParams?: URLSearchParams): Promise<AllStats> => {
  const response = await fetch(buildUrl('/stats', searchParams));
  if (!response.ok) {
    throw new Error('Failed to fetch stats');
  }
  return response.json();
};

const fetchTotalLieux = async (searchParams?: URLSearchParams): Promise<number> => {
  const response = await fetch(buildUrl('/stats/total', searchParams));
  if (!response.ok) {
    throw new Error('Failed to fetch total lieux');
  }
  const data = await response.json();
  return data.totalLieux;
};

const fetchRegionTotalLieux = async (slug: string, searchParams?: URLSearchParams): Promise<number> => {
  const response = await fetch(buildUrl(`/stats/regions/${slug}`, searchParams));
  if (!response.ok) {
    throw new Error('Failed to fetch region total lieux');
  }
  const data = await response.json();
  return data.totalLieux;
};

type DepartementLieuxResponse = {
  lieux: LieuListItem[];
  totalLieux: number;
};

const fetchDepartementLieux = async (
  code: string,
  page = 1,
  limit = 10,
  searchParams?: URLSearchParams
): Promise<DepartementLieuxResponse> => {
  const params = new URLSearchParams(searchParams);
  params.set('page', String(page));
  params.set('limit', String(limit));

  const response = await fetch(buildUrl(`/lieux/departement/${code}`, params));
  if (!response.ok) {
    throw new Error('Failed to fetch departement lieux');
  }
  return response.json();
};

const fetchLieuxAutour = async (page = 1, limit = 10, searchParams?: URLSearchParams): Promise<DepartementLieuxResponse> => {
  const params = new URLSearchParams(searchParams);
  params.set('page', String(page));
  params.set('limit', String(limit));

  const response = await fetch(buildUrl('/lieux/autour', params));
  if (!response.ok) {
    throw new Error('Failed to fetch lieux autour');
  }
  return response.json();
};

type LieuxResponse = {
  lieux: LieuListItem[];
  totalLieux: number;
};

const fetchAllLieux = async (page = 1, limit = 24, searchParams?: URLSearchParams): Promise<LieuxResponse> => {
  const params = new URLSearchParams(searchParams);
  params.set('page', String(page));
  params.set('limit', String(limit));

  const response = await fetch(buildUrl('/lieux', params));
  if (!response.ok) {
    throw new Error('Failed to fetch lieux');
  }
  return response.json();
};

const fetchRegionLieux = async (slug: string, page = 1, limit = 24, searchParams?: URLSearchParams): Promise<LieuxResponse> => {
  const params = new URLSearchParams(searchParams);
  params.set('page', String(page));
  params.set('limit', String(limit));

  const response = await fetch(buildUrl(`/lieux/region/${slug}`, params));
  if (!response.ok) {
    throw new Error('Failed to fetch region lieux');
  }
  return response.json();
};

const fetchLieu = async (id: string): Promise<LieuDetails | null> => {
  const response = await fetch(buildUrl(`/lieux/${encodeURIComponent(id)}`));
  if (response.status === INTROUVABLE) {
    return null;
  }
  if (!response.ok) {
    throw new Error('Failed to fetch lieu');
  }
  return response.json();
};

const fetchSources = async (): Promise<string[]> => {
  const response = await fetch(buildUrl('/sources'));
  if (!response.ok) {
    throw new Error('Failed to fetch sources');
  }
  const data: { sources?: string[] } = await response.json();
  return data.sources ?? [];
};

export const apiHttp = {
  fetchAllStats,
  fetchTotalLieux,
  fetchRegionTotalLieux,
  fetchDepartementLieux,
  fetchLieuxAutour,
  fetchAllLieux,
  fetchRegionLieux,
  fetchLieu,
  fetchSources
};

export type CartographieApi = typeof apiHttp;
