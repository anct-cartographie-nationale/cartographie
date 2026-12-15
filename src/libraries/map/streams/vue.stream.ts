import type { BBox } from 'geojson';
import { BehaviorSubject } from 'rxjs';
import { arrondirLeZoom } from './zoom.stream';

export type Vue = { zoom: number; boundingBox: BBox };

const VUE_AVANT_LA_CARTE: Vue = { zoom: 0, boundingBox: [0, 0, 0, 0] };

const vueSubject$ = new BehaviorSubject<Vue>(VUE_AVANT_LA_CARTE);

export const vue$ = vueSubject$.asObservable();

export const setVue = ({ zoom, boundingBox }: Vue) => vueSubject$.next({ zoom: arrondirLeZoom(zoom), boundingBox });
