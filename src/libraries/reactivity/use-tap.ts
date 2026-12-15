'use client';

import { useEffect, useRef } from 'react';
import type { Observable } from 'rxjs';

export const useTap = <T>(to$: Observable<T>, next: (value: T) => void): void => {
  const ref = useRef(next);
  ref.current = next;

  useEffect(() => {
    const subscription = to$.subscribe((value) => ref.current(value));
    return () => subscription.unsubscribe();
  }, [to$]);
};
