import { type ElementDeLaCarte, isCluster, type PointDuLieu } from './lieu';

export type LieuxDUnRegroupement = {
  readonly getLeaves: (clusterId: number, limit?: number) => PointDuLieu[];
};

export const clusterContainingLieu = (
  regroupements: LieuxDUnRegroupement,
  elements: ElementDeLaCarte[],
  lieuId: string
): number | undefined =>
  elements
    .filter(isCluster)
    .find(({ properties: { cluster_id } }) =>
      regroupements.getLeaves(cluster_id, Number.POSITIVE_INFINITY).some(({ properties: { id } }) => id === lieuId)
    )?.properties.cluster_id;
