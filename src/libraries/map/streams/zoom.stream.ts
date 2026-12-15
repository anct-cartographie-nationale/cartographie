import { BehaviorSubject } from 'rxjs';

const ZOOM_INITIAL = 5.5;

const zoomSubject$ = new BehaviorSubject<number>(ZOOM_INITIAL);

export const zoom$ = zoomSubject$.asObservable();

export const setZoom = (zoom: number) => zoomSubject$.next(Math.round(zoom * 10) / 10);
