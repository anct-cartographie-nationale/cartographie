'use client';

import { useMemo } from 'react';
import { inject } from '@/libraries/injection';
import { TERRITOIRE_FILTER } from './territoire-filter.key';
import { territoireFilterToParams } from './territoire-filter-to-params';

export const useFilteredSearchParams = (searchParams: URLSearchParams): URLSearchParams => {
  const territoireFilter = inject(TERRITOIRE_FILTER);

  return useMemo(() => territoireFilterToParams(searchParams, territoireFilter), [searchParams, territoireFilter]);
};
