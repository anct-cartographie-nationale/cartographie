import { useMemo } from 'react';
import { TERRITOIRE_FILTER } from '@/libraries/filtre-de-territoire';
import { inject } from '@/libraries/injection';
import type { BreadcrumbItem } from './filter-breadcrumb-items';
import { filterBreadcrumbItems } from './filter-breadcrumb-items';

export const useBreadcrumbItems = (items: BreadcrumbItem[]): BreadcrumbItem[] => {
  const territoireFilter = inject(TERRITOIRE_FILTER);

  return useMemo(() => filterBreadcrumbItems(items, territoireFilter), [items, territoireFilter]);
};
