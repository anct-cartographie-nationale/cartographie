import { distinctUntilChanged, type Observable, ReplaySubject } from 'rxjs';

export const createStyledMapStream = <TMap>(): {
  styledMap: (map: TMap) => void;
  firstStyledMap$: Observable<TMap>;
} => {
  const styledMap$ = new ReplaySubject<TMap>(1);
  return {
    styledMap: (map: TMap) => styledMap$.next(map),
    firstStyledMap$: styledMap$.pipe(distinctUntilChanged())
  };
};
