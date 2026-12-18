import { filter, Observable, take } from 'rxjs';

const PART_VISIBLE_POUR_APPARAITRE = 0.01;

export const visibilite$ = (element: Element): Observable<boolean> =>
  new Observable<boolean>((abonne) => {
    const observateur = new IntersectionObserver(
      (entrees) => {
        const derniere = entrees.at(-1);
        if (derniere != null) {
          abonne.next(derniere.intersectionRatio > 0);
        }
      },
      { threshold: PART_VISIBLE_POUR_APPARAITRE }
    );
    observateur.observe(element);
    return () => observateur.disconnect();
  });

export const premiereApparition = (visibilites$: Observable<boolean>): Observable<true> =>
  visibilites$.pipe(
    filter((visible): visible is true => visible),
    take(1)
  );
