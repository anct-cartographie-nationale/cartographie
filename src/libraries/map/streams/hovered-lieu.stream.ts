import { BehaviorSubject, distinctUntilChanged, map, type Observable } from 'rxjs';

const hoveredLieuSubject$ = new BehaviorSubject<string | undefined>(undefined);

export const hoveredLieu$ = hoveredLieuSubject$.pipe(distinctUntilChanged());

export const hoverLieu = (id: string) => hoveredLieuSubject$.next(id);

export const leaveLieu = (id: string) => {
  if (hoveredLieuSubject$.value === id) {
    hoveredLieuSubject$.next(undefined);
  }
};

export const isLieuHoveredIn =
  (hovered$: Observable<string | undefined>) =>
  (id: string): Observable<boolean> =>
    hovered$.pipe(
      map((hovered) => hovered === id),
      distinctUntilChanged()
    );

export const isLieuHovered$ = isLieuHoveredIn(hoveredLieu$);
