const GEOCODAGE_SEARCH_URL = 'https://data.geopf.fr/geocodage/search';

const REQUEST_TIMEOUT_MS = 5000;

const QUERY_MIN_LENGTH = 3;

const QUERY_MAX_LENGTH = 200;

const STARTS_WITH_A_LETTER_OR_A_NUMBER = /^[\p{L}\p{N}]/u;

export const isGeocodableQuery = (input: string): boolean => {
  const query = input.trim();
  return query.length >= QUERY_MIN_LENGTH && query.length <= QUERY_MAX_LENGTH && STARTS_WITH_A_LETTER_OR_A_NUMBER.test(query);
};

export const fetchGeocodage = async <T>(params: Record<string, string>): Promise<T> => {
  const res = await fetch(`${GEOCODAGE_SEARCH_URL}?${new URLSearchParams(params)}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  });
  if (!res.ok) {
    throw new Error(res.statusText);
  }
  return res.json();
};
