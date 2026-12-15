import { BehaviorSubject, combineLatest, distinctUntilChanged, map } from 'rxjs';

const actionSubject$ = new BehaviorSubject<boolean>(false);

const requetesEnCoursSubject$ = new BehaviorSubject<number>(0);

export const load$ = combineLatest([actionSubject$, requetesEnCoursSubject$]).pipe(
  map(([action, requetesEnCours]) => action || requetesEnCours > 0),
  distinctUntilChanged()
);

export const startLoad = () => actionSubject$.next(true);

export const endLoad = () => actionSubject$.next(false);

export const setRequetesEnCours = (nombre: number) => requetesEnCoursSubject$.next(nombre);
