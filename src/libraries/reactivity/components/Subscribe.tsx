import type { ReactNode } from 'react';
import type { Observable } from 'rxjs';
import { useSubscribe } from '../use-subscribe';

export const Subscribe = <T,>({
  to$,
  startWith,
  fallback,
  onError,
  children
}: {
  to$: Observable<T>;
  startWith?: T;
  fallback?: ReactNode;
  onError?: (error: Error) => ReactNode;
  children: (value: T) => ReactNode;
}) => {
  const [value, error] = useSubscribe(to$, startWith);

  if (error) {
    return onError?.(error) ?? null;
  }

  return value === undefined ? (fallback ?? null) : children(value);
};
