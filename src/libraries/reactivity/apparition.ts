import { filter, type Observable, take } from 'rxjs';

export const premiereApparition = (visibilites$: Observable<boolean>): Observable<true> =>
  visibilites$.pipe(
    filter((visible): visible is true => visible),
    take(1)
  );
