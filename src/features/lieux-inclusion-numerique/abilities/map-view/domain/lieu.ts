export type Lieu = { id: string; nom: string; latitude: number; longitude: number };

type Point = { type: 'Point'; coordinates: number[] };

export type PointDuLieu = { type: 'Feature'; properties: Lieu; geometry: Point };

export type Regroupement = {
  type: 'Feature';
  id?: string | number | undefined;
  properties: { cluster_id: number; point_count: number };
  geometry: Point;
};

export type ElementDeLaCarte = PointDuLieu | Regroupement;

export type LieuxAffiches = { features: ElementDeLaCarte[]; highlightedClusterId: number | undefined };

export const toPointFeature = (lieu: Lieu): PointDuLieu => ({
  type: 'Feature',
  properties: lieu,
  geometry: { type: 'Point', coordinates: [lieu.longitude, lieu.latitude] }
});

export const isCluster = (element: ElementDeLaCarte): element is Regroupement => 'cluster_id' in element.properties;

export const isLieu = (element: ElementDeLaCarte): element is PointDuLieu => !isCluster(element);
