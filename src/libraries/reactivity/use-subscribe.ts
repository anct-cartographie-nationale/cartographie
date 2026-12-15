'use client';

import { useEffect, useState } from 'react';
import type { Observable } from 'rxjs';

type SubscriptionResult<T> = [value: T | undefined, error: Error | undefined];

export const useSubscribe = <T>(to$: Observable<T>, startWith?: T): SubscriptionResult<T> => {
  const [value, setValue] = useState<T | undefined>(startWith);
  const [error, setError] = useState<Error>();

  useEffect(() => {
    const subscription = to$.subscribe({ next: setValue, error: setError });
    return () => subscription.unsubscribe();
  }, [to$]);

  return [value ?? undefined, error ?? undefined];
};
