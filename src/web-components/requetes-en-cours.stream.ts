import { notifyManager, type QueryClient } from '@tanstack/react-query';
import { distinctUntilChanged, Observable } from 'rxjs';

export const requetesEnCours$ = (client: QueryClient): Observable<number> =>
  new Observable<number>((abonne) => {
    const publier = () => abonne.next(client.isFetching());
    publier();
    return client.getQueryCache().subscribe(notifyManager.batchCalls(publier));
  }).pipe(distinctUntilChanged());
