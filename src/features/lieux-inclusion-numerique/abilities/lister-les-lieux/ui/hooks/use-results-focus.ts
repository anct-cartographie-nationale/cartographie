'use client';

import { useMemo, useRef } from 'react';
import { filter } from 'rxjs';
import { clearResultsFocusRequest, resultsFocusRequest$ } from '@/libraries/map';
import { useTap } from '@/libraries/reactivity';

export const useResultsFocus = (key: string) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const focusRequestForPlace$ = useMemo(() => resultsFocusRequest$.pipe(filter((requested) => requested === key)), [key]);

  useTap(focusRequestForPlace$, () => {
    titleRef.current?.focus();
    clearResultsFocusRequest();
  });

  return titleRef;
};
