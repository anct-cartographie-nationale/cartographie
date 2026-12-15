import { serverEnv } from '@/env.server';
import { toQueryParams } from '@/libraries/api';
import { fetchApi } from '@/libraries/utils/fetch-api';
import { LIEUX_ROUTE, type LieuxRouteOptions, type LieuxRouteResponse } from './routes/lieux';
import { MEDIATEURS_ROUTE, type MediateursRouteOptions, type MediateursRouteResponse } from './routes/mediateurs';

const PLAGE_NON_SATISFAISABLE = 416;

type InclusionNumeriqueApiRoute = typeof LIEUX_ROUTE | typeof MEDIATEURS_ROUTE;

type InclusionNumeriqueApiOptions = {
  [LIEUX_ROUTE]: LieuxRouteOptions;
  [MEDIATEURS_ROUTE]: MediateursRouteOptions;
};

type InclusionNumeriqueApiResponse = {
  [LIEUX_ROUTE]: LieuxRouteResponse;
  [MEDIATEURS_ROUTE]: MediateursRouteResponse;
};

class ResponseError extends Error {
  public readonly response: Response;

  constructor(message: string, response: Response) {
    super(message);
    this.response = response;
    this.name = 'ResponseError';
  }
}

const separators: {
  [TRoute in InclusionNumeriqueApiRoute]: { [TOption in keyof InclusionNumeriqueApiOptions[TRoute]]: string };
} = {
  [LIEUX_ROUTE]: { order: '.', select: ',' },
  [MEDIATEURS_ROUTE]: {}
};

const withStripNullsHeader = (headers: Headers): Headers => {
  headers.set('Accept', 'application/vnd.pgrst.array+json;nulls=stripped');
  return headers;
};

const withRequiredOptions: {
  [TRoute in InclusionNumeriqueApiRoute]: (
    options?: InclusionNumeriqueApiOptions[TRoute]
  ) => InclusionNumeriqueApiOptions[TRoute] | undefined;
} = {
  [LIEUX_ROUTE]: (options) => ({ ...options, filter: { 'adresse->>code_insee': 'not.is.null', ...options?.filter } }),
  [MEDIATEURS_ROUTE]: (options) => options
};

const emptyResponse: { [TRoute in InclusionNumeriqueApiRoute]: () => InclusionNumeriqueApiResponse[TRoute] } = {
  [LIEUX_ROUTE]: () => [],
  [MEDIATEURS_ROUTE]: () => []
};

export const inclusionNumeriqueFetchApi = async <TRoute extends InclusionNumeriqueApiRoute>(
  route: TRoute,
  options?: InclusionNumeriqueApiOptions[TRoute],
  headers?: Headers,
  fetchOptions?: { noCache?: boolean }
): Promise<[InclusionNumeriqueApiResponse[TRoute], Headers]> => {
  const finalOptions = withRequiredOptions[route](options);
  const res = await fetchApi(
    {
      baseUrl: 'https://api.inclusion-numerique.anct.gouv.fr',
      revalidate: 21_600,
      token: serverEnv.INCLUSION_NUMERIQUE_API_TOKEN,
      ...(fetchOptions?.noCache != null && { noCache: fetchOptions.noCache })
    },
    withStripNullsHeader(headers ?? new Headers())
  )(route, finalOptions ? toQueryParams(finalOptions, separators[route]) : undefined);

  if (res.status === PLAGE_NON_SATISFAISABLE) {
    return [emptyResponse[route](), res.headers];
  }

  if (!res.ok) {
    throw new ResponseError('Failed to fetch data from inclusion-numerique API', res);
  }

  return [await res.json(), res.headers];
};
