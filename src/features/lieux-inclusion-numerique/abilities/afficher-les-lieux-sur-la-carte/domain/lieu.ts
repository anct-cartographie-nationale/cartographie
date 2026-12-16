export type Lieu = { readonly id: string; readonly nom: string; readonly latitude: number; readonly longitude: number };

type Point = { readonly type: 'Point'; readonly coordinates: number[] };

export type PointDuLieu = { readonly type: 'Feature'; readonly properties: Lieu; readonly geometry: Point };

export type Regroupement = {
  readonly type: 'Feature';
  readonly id?: string | number | undefined;
  readonly properties: { readonly cluster_id: number; readonly point_count: number };
  readonly geometry: Point;
};

export type ElementDeLaCarte = PointDuLieu | Regroupement;

export type LieuxAffiches = { readonly features: ElementDeLaCarte[]; readonly highlightedClusterId: number | undefined };

export const toPointFeature = (lieu: Lieu): PointDuLieu => ({
  type: 'Feature',
  properties: lieu,
  geometry: { type: 'Point', coordinates: [lieu.longitude, lieu.latitude] }
});

export const isCluster = (element: ElementDeLaCarte): element is Regroupement => 'cluster_id' in element.properties;

export const isLieu = (element: ElementDeLaCarte): element is PointDuLieu => !isCluster(element);
