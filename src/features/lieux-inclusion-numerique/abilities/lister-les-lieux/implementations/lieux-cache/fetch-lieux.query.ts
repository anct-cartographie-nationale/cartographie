import { Page, PageSize, type Paginated, paginate } from '@arckit/resultset';
import { pick } from '@/libraries/collections';
import {
  type Collectivite,
  type FiltersSchema,
  LIEU_LIST_FIELDS,
  type LieuDeLaListe,
  type LieuxRouteResponse
} from '@/libraries/inclusion-numerique-api';
import type { Localisation } from '@/libraries/inclusion-numerique-api/transfer';
import { filterLieux, type LieuxSource, lieuxSource, nearestLieux } from '@/libraries/lieux-cache';

type PaginationParams = {
  page: number;
  limit: number;
};

export type PageDeLieux = Paginated<LieuDeLaListe>;

const LIEUX_AUTOUR_LIMIT = 200;

const avecLesChampsDeLaListe = pick<LieuxRouteResponse[number], keyof LieuDeLaListe>(LIEU_LIST_FIELDS);

const toPaginatedListItems = (lieux: LieuxRouteResponse, { page, limit }: PaginationParams): PageDeLieux => {
  const paginated = paginate(lieux, { page: Page(page), pageSize: PageSize(limit) });
  return { ...paginated, items: paginated.items.map(avecLesChampsDeLaListe) };
};

export const fetchLieuxFrom =
  ({ getAllLieux, getOpeningHoursCache }: LieuxSource) =>
  (collectivite?: Collectivite) =>
  async (filters: FiltersSchema, pagination: PaginationParams, maintenant: Date): Promise<PageDeLieux> => {
    const [allLieux, ohCache] = await Promise.all([getAllLieux(), getOpeningHoursCache()]);
    return toPaginatedListItems(filterLieux(allLieux, filters, collectivite, { ohCache, maintenant }), pagination);
  };

export const fetchLieuxAutourFrom =
  ({ getAllLieux, getOpeningHoursCache }: LieuxSource) =>
  (centre: Localisation) =>
  async (filters: FiltersSchema, pagination: PaginationParams, maintenant: Date): Promise<PageDeLieux> => {
    const [allLieux, ohCache] = await Promise.all([getAllLieux(), getOpeningHoursCache()]);
    return toPaginatedListItems(
      nearestLieux(centre, LIEUX_AUTOUR_LIMIT)(filterLieux(allLieux, filters, undefined, { ohCache, maintenant })),
      pagination
    );
  };

export const fetchLieux = fetchLieuxFrom(lieuxSource);

export const fetchLieuxAutour = fetchLieuxAutourFrom(lieuxSource);
