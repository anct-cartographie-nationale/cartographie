import { BehaviorSubject } from 'rxjs';

const ZOOM_INITIAL = 5.5;

const zoomSubject$ = new BehaviorSubject<number>(ZOOM_INITIAL);

export const zoom$ = zoomSubject$.asObservable();

export const arrondirLeZoom = (zoom: number): number => Math.round(zoom * 10) / 10;

export const setZoom = (zoom: number) => zoomSubject$.next(arrondirLeZoom(zoom));
