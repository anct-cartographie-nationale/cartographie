'use client';

import { useNavigate } from '@tanstack/react-router';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from './navigation';

type UseQueryStateOptions = {
  defaultValue?: string;
};

type SetQueryStateValue = string | ((prev: string) => string) | null;

export const useQueryState = (
  key: string,
  options: UseQueryStateOptions = {}
): [string, (value: SetQueryStateValue) => Promise<URLSearchParams>] => {
  const search = useSearchParams();
  const navigate = useNavigate();

  const value = useMemo(() => search.get(key) ?? options.defaultValue ?? '', [search, key, options.defaultValue]);

  const setValue = useCallback(
    async (newValue: SetQueryStateValue): Promise<URLSearchParams> => {
      const resolvedValue: string | null = typeof newValue === 'function' ? newValue(value) : newValue;

      await navigate({
        to: '.',
        search: (prev: Record<string, string>) => ({
          ...prev,
          [key]: resolvedValue || undefined
        }),
        replace: true
      });

      return new URLSearchParams([
        ...[...search].filter(([param]) => param !== key),
        ...(resolvedValue ? [[key, resolvedValue]] : [])
      ]);
    },
    [navigate, key, value, search]
  );

  return [value, setValue];
};
