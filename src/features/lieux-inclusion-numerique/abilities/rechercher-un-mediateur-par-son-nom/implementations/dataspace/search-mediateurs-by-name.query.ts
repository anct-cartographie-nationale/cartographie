import { inclusionNumeriqueFetchApi, MEDIATEURS_ROUTE } from '@/libraries/inclusion-numerique-api';
import type { MediateursRouteResponse } from '@/libraries/inclusion-numerique-api/routes/mediateurs';

type ApiDesMediateurs = (
  route: typeof MEDIATEURS_ROUTE,
  options: { filter: { name: string } }
) => Promise<[MediateursRouteResponse, Headers]>;

export const searchMediateursByNameFrom =
  (api: ApiDesMediateurs) =>
  async (name: string): Promise<MediateursRouteResponse> => {
    const [mediateurs] = await api(MEDIATEURS_ROUTE, { filter: { name } });
    return mediateurs;
  };

export const searchMediateursByName = searchMediateursByNameFrom(inclusionNumeriqueFetchApi);
