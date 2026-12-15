'use client';

import { useMemo, useRef } from 'react';
import { filter } from 'rxjs';
import { useTap } from '@/libraries/reactivity';
import { clearResultsFocusRequest, resultsFocusRequest$ } from '@/shared/ui/results-focus.stream';

export const useResultsFocus = (key: string) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const focusRequestForPlace$ = useMemo(() => resultsFocusRequest$.pipe(filter((requested) => requested === key)), [key]);

  useTap(focusRequestForPlace$, () => {
    titleRef.current?.focus();
    clearResultsFocusRequest();
  });

  return titleRef;
};
