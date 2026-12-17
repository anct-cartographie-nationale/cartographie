import type { LieuxDUnRegroupement } from './cluster-containing-lieu';
import type { ZoneIndisponible } from './errors';
import type { ElementDeLaCarte, Lieu, PointDuLieu } from './lieu';

type Limites = [number, number, number, number] | [number, number, number, number, number, number];

export type Regroupeur = LieuxDUnRegroupement & {
  readonly load: (points: PointDuLieu[]) => Regroupeur;
  readonly getClusters: (limites: Limites, zoom: number) => ElementDeLaCarte[];
  readonly getClusterExpansionZoom: (clusterId: number) => number;
};

export type LieuxForChunk = (position: [number, number], searchParams: URLSearchParams) => Promise<Lieu[] | ZoneIndisponible>;

export type SignalerZonesIndisponibles = (zones: readonly ZoneIndisponible[]) => void;

export type LieuxSurLaCarte<Flux> = {
  readonly creerSupercluster: () => Regroupeur;
  readonly lieuxWithHighlight$: (supercluster: Regroupeur, searchParams: URLSearchParams) => Flux;
};
