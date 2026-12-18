const QUERY_MIN_LENGTH = 3;

const QUERY_MAX_LENGTH = 200;

const STARTS_WITH_A_LETTER_OR_A_NUMBER = /^[\p{L}\p{N}]/u;

export const isGeocodableQuery = (input: string): boolean => {
  const query = input.trim();
  return query.length >= QUERY_MIN_LENGTH && query.length <= QUERY_MAX_LENGTH && STARTS_WITH_A_LETTER_OR_A_NUMBER.test(query);
};
