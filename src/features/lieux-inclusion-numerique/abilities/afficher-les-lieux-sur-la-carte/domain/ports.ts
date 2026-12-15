import type { LieuxDUnRegroupement } from './cluster-containing-lieu';
import type { ElementDeLaCarte, Lieu, PointDuLieu } from './lieu';

type Limites = [number, number, number, number] | [number, number, number, number, number, number];

export type Regroupeur = LieuxDUnRegroupement & {
  load: (points: PointDuLieu[]) => Regroupeur;
  getClusters: (limites: Limites, zoom: number) => ElementDeLaCarte[];
  getClusterExpansionZoom: (clusterId: number) => number;
};

export type LieuxForChunk = (position: [number, number], searchParams: URLSearchParams) => Promise<Lieu[]>;

export type LieuxSurLaCarte<Flux> = {
  creerSupercluster: () => Regroupeur;
  lieuxWithHighlight$: (supercluster: Regroupeur, searchParams: URLSearchParams) => Flux;
};
